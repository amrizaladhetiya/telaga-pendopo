import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createProceduralTextures } from './textures';
import { GebyokGate, type SceneMotionState } from './GebyokGate';
import { PendopoHall } from './PendopoHall';
import { CourtyardGarden } from './CourtyardGarden';
import type { WebGLCapability } from '../utils/webgl';

interface PendopoCanvasProps {
  capability: WebGLCapability;
  motionRef: React.MutableRefObject<SceneMotionState>;
  reducedMotion: boolean;
  paused: boolean;
  onSceneReady: () => void;
  onFatalError: () => void;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface InnerSceneProps {
  motionRef: React.MutableRefObject<SceneMotionState>;
  reducedMotion: boolean;
  enableShadows: boolean;
  onSceneReady: () => void;
}

function InnerPendopoScene({
  motionRef,
  reducedMotion,
  enableShadows,
  onSceneReady,
}: InnerSceneProps) {
  const textures = useMemo(() => createProceduralTextures(), []);
  const { camera, size, scene } = useThree();
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const signaledReady = useRef(false);

  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const dayFogColor = useMemo(() => new THREE.Color('#D5BA95'), []);
  const duskFogColor = useMemo(() => new THREE.Color('#141E20'), []);
  const daySunColor = useMemo(() => new THREE.Color('#FFE0AD'), []);
  const duskSunColor = useMemo(() => new THREE.Color('#C27442'), []);
  const dayHemiSky = useMemo(() => new THREE.Color('#F7DFC0'), []);
  const duskHemiSky = useMemo(() => new THREE.Color('#2B424A'), []);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  useFrame(({ clock }) => {
    if (!signaledReady.current) {
      signaledReady.current = true;
      onSceneReady();
    }

    const t = clock.getElapsedTime();
    const { cameraProgress, twilightProgress, scrollOrbit } = motionRef.current;

    // Responsive aspect framing so both narrow portrait mobile (320px-430px)
    // and widescreen desktop (1366px-1920px) frame the gebyok & pendopo intentionally
    const aspect = size.width / Math.max(1, size.height);
    const isPortrait = aspect < 0.85;
    const isCompactSplit = aspect >= 0.85 && aspect < 1.15;

    const perspCam = camera as THREE.PerspectiveCamera;
    const targetFov = isPortrait ? 48 : isCompactSplit ? 45 : 40;
    if (Math.abs(perspCam.fov - targetFov) > 0.05) {
      perspCam.fov = THREE.MathUtils.lerp(perspCam.fov, targetFov, 0.12);
      perspCam.updateProjectionMatrix();
    }

    // Smooth camera choreography along the ceremonial axis:
    // Start outside sealed gebyok -> glide cleanly through open threshold (z=0) ->
    // settle overlooking the reflective telaga stepping stones AND full Joglo Pendopo roofline!
    const startZ = isPortrait ? 6.15 : 5.05;
    const endZ = isPortrait ? -1.45 : isCompactSplit ? -1.35 : -2.05;
    const twilightPull = twilightProgress * -0.55;

    // Gentle ease-in-out curve for Z travel (never constant linear velocity)
    const p = THREE.MathUtils.clamp(cameraProgress, 0, 1);
    const camZ = THREE.MathUtils.lerp(startZ, endZ, p) + twilightPull;

    // Subtle human-height arc: slight dip through threshold, elevated courtyard overlook
    const stepArc = Math.sin(p * Math.PI) * 0.15;
    const startY = isPortrait ? 1.88 : 1.84;
    const endY = isPortrait ? 2.26 : 2.18;
    const idleBreathY = reducedMotion ? 0 : Math.sin(t * 0.45) * 0.025;
    const camY = THREE.MathUtils.lerp(startY, endY, p) + stepArc + idleBreathY;

    // Subtle horizontal gaze parallax during reading / evening settle
    const idleDriftX = reducedMotion ? 0 : Math.sin(t * 0.32) * (0.04 + p * 0.11);
    const orbitX = Math.sin(scrollOrbit * Math.PI) * 0.42 * p;
    const camX = idleDriftX + orbitX;

    camera.position.set(camX, camY, camZ);

    // Look target transitions from center of carved gebyok doors -> full majestic Joglo Pendopo
    const targetY = THREE.MathUtils.lerp(isPortrait ? 1.94 : 1.9, 2.72, p) + twilightProgress * 0.08;
    const targetZ = THREE.MathUtils.lerp(0.0, -12.6, Math.pow(p, 0.72));
    lookTarget.set(orbitX * 0.18, targetY, targetZ);
    camera.lookAt(lookTarget);

    // Synchronize golden-hour -> evening twilight atmosphere & directional lighting
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(dayFogColor).lerp(duskFogColor, twilightProgress);
      scene.fog.near = THREE.MathUtils.lerp(20, 13, twilightProgress);
      scene.fog.far = THREE.MathUtils.lerp(76, 54, twilightProgress);
    }

    if (sunLightRef.current) {
      const sunPulse = reducedMotion ? 0 : Math.sin(t * 0.35) * 0.08;
      sunLightRef.current.intensity =
        THREE.MathUtils.lerp(3.65, 0.42, twilightProgress) + sunPulse;
      sunLightRef.current.color.copy(daySunColor).lerp(duskSunColor, twilightProgress);
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(1.65, 0.48, twilightProgress);
      hemiLightRef.current.color.copy(dayHemiSky).lerp(duskHemiSky, twilightProgress);
    }

    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.lerp(1.38, 0.32, twilightProgress);
    }
  });

  return (
    <>
      <fog attach="fog" args={['#D5BA95', 18, 72]} />

      {/* Warm filtered late-afternoon Javanese sunlight entering diagonally across the gebyok */}
      <directionalLight
        ref={sunLightRef}
        position={[-6.2, 7.6, 9.2]}
        intensity={3.65}
        color="#FFE0AD"
        castShadow={enableShadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={38}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
      />

      {/* Warm golden architectural bounce fill illuminating carved teak wood relief */}
      <directionalLight
        ref={fillLightRef}
        position={[5.2, 3.8, 7.8]}
        intensity={1.38}
        color="#F4CFA0"
      />

      <hemisphereLight
        ref={hemiLightRef}
        args={['#FFF0D4', '#5D402B', 1.65]}
      />

      <GebyokGate
        textures={textures}
        motionRef={motionRef}
        reducedMotion={reducedMotion}
        enableShadows={enableShadows}
      />
      <PendopoHall
        textures={textures}
        motionRef={motionRef}
        reducedMotion={reducedMotion}
        enableShadows={enableShadows}
      />
      <CourtyardGarden
        textures={textures}
        motionRef={motionRef}
        reducedMotion={reducedMotion}
        enableShadows={enableShadows}
      />
    </>
  );
}

export function PendopoCanvas({
  capability,
  motionRef,
  reducedMotion,
  paused,
  onSceneReady,
  onFatalError,
}: PendopoCanvasProps) {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost || !capability.supported) {
    return null;
  }

  return (
    <CanvasErrorBoundary onError={onFatalError}>
      <Canvas
        shadows={capability.enableShadows}
        dpr={[1, capability.maxDpr]}
        frameloop={paused ? 'demand' : 'always'}
        camera={{ fov: 38, near: 0.15, far: 120, position: [0, 1.82, 5.05] }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.18,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          const handleLost = (ev: Event) => {
            ev.preventDefault();
            setContextLost(true);
            onFatalError();
          };
          dom.addEventListener('webglcontextlost', handleLost, false);
        }}
      >
        <InnerPendopoScene
          motionRef={motionRef}
          reducedMotion={reducedMotion}
          enableShadows={capability.enableShadows}
          onSceneReady={onSceneReady}
        />
      </Canvas>
    </CanvasErrorBoundary>
  );
}
