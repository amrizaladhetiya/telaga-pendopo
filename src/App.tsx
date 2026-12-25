import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { weddingConfig } from './config/wedding';
import { parseGuestNameFromUrl } from './utils/guest';
import { detectWebGLCapability } from './utils/webgl';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useVisibilityPause } from './hooks/useVisibilityPause';
import type { SceneMotionState } from './scenes/GebyokGate';
import { PendopoCanvas } from './scenes/PendopoCanvas';
import { StaticFallbackScene } from './scenes/StaticFallbackScene';
import {
  createOpeningTimeline,
  resetMotionToSealed,
  snapMotionToEntered,
} from './animations/openingTimeline';
import { setupScrollChoreography } from './animations/scrollChoreography';
import { CoverOverlay } from './components/CoverOverlay';
import { SceneNav } from './components/SceneNav';
import { PendopoIntroSection } from './components/PendopoIntroSection';
import { CoupleSection } from './components/CoupleSection';
import { StorySection } from './components/StorySection';
import { WeddingDaySection } from './components/WeddingDaySection';
import { GallerySection } from './components/GallerySection';
import { RsvpSection } from './components/RsvpSection';
import { GiftSection } from './components/GiftSection';
import { ClosingSection } from './components/ClosingSection';

type ExperienceStage = 'sealed' | 'opening' | 'entered';

export function App() {
  const reducedMotion = useReducedMotion();
  const isTabHidden = useVisibilityPause();

  const guest = useMemo(
    () =>
      parseGuestNameFromUrl(
        typeof window !== 'undefined' ? window.location.search : '',
        weddingConfig.opening.defaultGuestName,
      ),
    [],
  );

  const forceFallback = useMemo(() => {
    if (!weddingConfig.features.enable3DScene) return true;
    if (typeof window === 'undefined') return true;
    const params = new URLSearchParams(window.location.search);
    return params.get('fallback') === '1' || params.get('lite') === '1';
  }, []);

  const capability = useMemo(
    () => detectWebGLCapability(forceFallback),
    [forceFallback],
  );

  const [stage, setStage] = useState<ExperienceStage>('sealed');
  const [introRevealed, setIntroRevealed] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(!capability.supported);
  const [twilightProgress, setTwilightProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('intro');
  const [isMobileOccluded, setIsMobileOccluded] = useState(false);

  const coverTextRef = useRef<HTMLDivElement | null>(null);
  const editorialRef = useRef<HTMLDivElement | null>(null);
  const openingTlRef = useRef<gsap.core.Timeline | null>(null);

  const motionRef = useRef<SceneMotionState>({
    doorProgress: 0,
    sealRelease: 0,
    cameraProgress: 0,
    twilightProgress: 0,
    scrollOrbit: 0,
  });

  // Lock body scroll cleanly while the gebyok gate is still sealed
  useEffect(() => {
    const locked = stage !== 'entered';
    document.body.classList.toggle('is-sealed', locked);
    return () => {
      document.body.classList.remove('is-sealed');
    };
  }, [stage]);

  // Expose lightweight debug telemetry hooks for QA verification (read-only)
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__TELAGA_STATE__ = {
      get stage() {
        return stage;
      },
      get webglActive() {
        return !webglFailed && sceneReady;
      },
      get motion() {
        return { ...motionRef.current };
      },
    };
  }, [stage, webglFailed, sceneReady]);

  // Attach GSAP ScrollTrigger editorial reveals & Scene 10 twilight transition after entering
  useEffect(() => {
    if (stage !== 'entered' || !editorialRef.current) return;

    const cleanup = setupScrollChoreography({
      container: editorialRef.current,
      motionState: motionRef.current,
      reducedMotion,
      onTwilightChange: (val) => {
        setTwilightProgress((prev) => (Math.abs(prev - val) > 0.02 ? val : prev));
      },
      onActiveSectionChange: (id) => {
        setActiveSection(id);
        // On mobile viewports (<1024px), Scenes 04-09 completely cover the fixed 3D canvas;
        // pause R3F rendering automatically while occluded to keep mid-range Android cool & 60fps.
        if (window.innerWidth < 1024) {
          setIsMobileOccluded(id !== 'intro' && id !== 'closing');
        } else {
          setIsMobileOccluded(false);
        }
      },
    });

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileOccluded(false);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cleanup();
    };
  }, [stage, reducedMotion]);

  const handleOpenInvitation = useCallback(() => {
    if (stage !== 'sealed') return;
    setStage('opening');
    setIntroRevealed(false);

    openingTlRef.current?.kill();

    if (webglFailed) {
      // Smooth 2D fallback transition matching the ceremonial timing
      const delayMs = reducedMotion ? 160 : 950;
      window.setTimeout(() => {
        snapMotionToEntered(motionRef.current);
        setIntroRevealed(true);
        setStage('entered');
      }, delayMs);
      return;
    }

    openingTlRef.current = createOpeningTimeline({
      motionState: motionRef.current,
      coverTextEl: coverTextRef.current,
      reducedMotion,
      onRevealIntro: () => {
        setIntroRevealed(true);
      },
      onComplete: () => {
        setIntroRevealed(true);
        setStage('entered');
      },
    });
  }, [stage, webglFailed, reducedMotion]);

  const handleSkipAnimation = useCallback(() => {
    openingTlRef.current?.kill();
    openingTlRef.current = null;
    snapMotionToEntered(motionRef.current);
    setIntroRevealed(true);
    setStage('entered');
  }, []);

  const handleReplayGate = useCallback(() => {
    openingTlRef.current?.kill();
    openingTlRef.current = null;
    window.scrollTo({ top: 0, behavior: 'auto' });
    resetMotionToSealed(motionRef.current);
    setTwilightProgress(0);
    setIsMobileOccluded(false);
    setIntroRevealed(false);
    setActiveSection('intro');
    setStage('sealed');
  }, []);

  const useLive3D = !webglFailed && capability.supported;
  const pauseCanvas = isTabHidden || (stage === 'entered' && isMobileOccluded);

  return (
    <div className={`app-shell app-shell--${stage}`}>
      {stage === 'entered' && (
        <a href="#section-couple" className="skip-to-content">
          Langsung ke isi undangan
        </a>
      )}

      {/* Single Fixed 3D / Fallback Architectural Stage */}
      <div className="scene-stage" aria-hidden="true">
        <StaticFallbackScene
          stage={stage}
          twilightProgress={twilightProgress}
          reason={webglFailed ? capability.reason ?? 'webgl-unavailable' : 'poster'}
        />

        {useLive3D && (
          <div className={`scene-stage__webgl ${sceneReady ? 'is-ready' : ''}`}>
            <PendopoCanvas
              capability={capability}
              motionRef={motionRef}
              reducedMotion={reducedMotion}
              paused={pauseCanvas}
              onSceneReady={() => setSceneReady(true)}
              onFatalError={() => setWebglFailed(true)}
            />
          </div>
        )}

        {stage === 'entered' && (
          <div className="scene-stage__caption">
            <span>{weddingConfig.events.venueName}</span>
            <span>{twilightProgress > 0.45 ? 'Senja · Lentera Pendopo' : 'Sore · Semarang'}</span>
          </div>
        )}
      </div>

      {/* Scene 01 & Scene 02 — Sealed Gebyok Cover & Choreographed Gate Opening */}
      <CoverOverlay
        stage={stage}
        guestName={guest.displayName}
        isLongGuestName={guest.isLong}
        coverTextRef={coverTextRef}
        onOpenInvitation={handleOpenInvitation}
        onSkipAnimation={handleSkipAnimation}
      />

      {/* Scene 03 — Scene 10 — Scrollable Editorial Invitation */}
      {stage === 'entered' && (
        <>
          <SceneNav
            activeSection={activeSection}
            onReplayGate={handleReplayGate}
          />

          <main ref={editorialRef} className="editorial-column">
            <PendopoIntroSection
              guestName={guest.displayName}
              isPersonalizedGuest={guest.isPersonalized}
              revealed={introRevealed}
            />
            <CoupleSection />
            <StorySection />
            <WeddingDaySection />
            <GallerySection />
            <RsvpSection
              initialGuestName={guest.displayName}
              isPersonalizedGuest={guest.isPersonalized}
            />
            <GiftSection />
            <ClosingSection onReplayGate={handleReplayGate} />
          </main>
        </>
      )}
    </div>
  );
}

export default App;
