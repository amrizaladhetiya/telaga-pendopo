import gsap from 'gsap';
import type { SceneMotionState } from '../scenes/GebyokGate';

export interface OpeningTimelineParams {
  motionState: SceneMotionState;
  coverTextEl: HTMLElement | null;
  reducedMotion: boolean;
  onRevealIntro: () => void;
  onComplete: () => void;
}

/**
 * Choreographs Scene 01 (Sealed) -> Scene 02 (Opening the Gate) -> Scene 03 (The Pendopo).
 *
 * Timeline schedule (seconds):
 * - 0.00 -> 0.35: Cover typography eases out smoothly
 * - 0.20 -> 0.80: Antique brass L&D monogram seal releases from door seam
 * - 0.50 -> 2.60: Both teak door leaves swing smoothly around outer hinges
 * - 1.20 -> 4.20: Camera glides cleanly through open threshold toward the Pendopo
 * - 4.00 -> 5.20: Arrival message & Scene 03 typography reveal gently
 */
export function createOpeningTimeline({
  motionState,
  coverTextEl,
  reducedMotion,
  onRevealIntro,
  onComplete,
}: OpeningTimelineParams): gsap.core.Timeline {
  const tl = gsap.timeline({
    defaults: { overwrite: 'auto' },
    onComplete,
  });

  if (reducedMotion) {
    if (coverTextEl) {
      tl.to(coverTextEl, { opacity: 0, duration: 0.22, ease: 'power1.out' }, 0);
    }
    tl.call(
      () => {
        motionState.sealRelease = 1;
        motionState.doorProgress = 1;
        motionState.cameraProgress = 1;
        onRevealIntro();
      },
      undefined,
      0.18,
    );
    return tl;
  }

  // 0.00 - 0.35s: Cover typography gracefully lifts and fades
  if (coverTextEl) {
    tl.to(
      coverTextEl,
      {
        opacity: 0,
        y: -16,
        duration: 0.35,
        ease: 'power2.inOut',
      },
      0,
    );
  }

  // 0.20 - 0.80s: Monogram brass clasp gently releases
  tl.to(
    motionState,
    {
      sealRelease: 1,
      duration: 0.6,
      ease: 'power2.inOut',
    },
    0.2,
  );

  // 0.50 - 2.60s: Two heavy teak door leaves open around outer hinge pivots
  tl.to(
    motionState,
    {
      doorProgress: 1,
      duration: 2.1,
      ease: 'power2.inOut',
    },
    0.5,
  );

  // 1.20 - 4.20s: Camera glides through the wide-open doorway across the reflective telaga
  tl.to(
    motionState,
    {
      cameraProgress: 1,
      duration: 3.0,
      ease: 'power3.inOut',
    },
    1.2,
  );

  // 4.00s: Begin revealing Scene 03 Pendopo arrival copy while camera settles
  tl.call(onRevealIntro, undefined, 4.0);

  // Gentle breathing pause before releasing full interactive state at 5.20s
  tl.to({}, { duration: 1.2 }, 4.0);

  return tl;
}

export function resetMotionToSealed(motionState: SceneMotionState): void {
  gsap.killTweensOf(motionState);
  motionState.doorProgress = 0;
  motionState.sealRelease = 0;
  motionState.cameraProgress = 0;
  motionState.twilightProgress = 0;
  motionState.scrollOrbit = 0;
}

export function snapMotionToEntered(motionState: SceneMotionState): void {
  gsap.killTweensOf(motionState);
  motionState.doorProgress = 1;
  motionState.sealRelease = 1;
  motionState.cameraProgress = 1;
  motionState.twilightProgress = 0;
}
