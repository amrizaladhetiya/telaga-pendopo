import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProceduralTextures } from './textures';
import {
  createCarvedMedallionGeometry,
  createCurvedBracketGeometry,
  createDrapedSwagGeometry,
  createGebyokCrownGeometry,
  createHangingCurtainGeometry,
  createUmpakPedestalGeometry,
} from './geometry';

export interface SceneMotionState {
  doorProgress: number; // 0 = sealed closed, 1 = fully swung open
  sealRelease: number; // 0 = attached on seam, 1 = unclasped and vanished
  cameraProgress: number; // 0 = cover shot, 1 = inside courtyard facing pendopo
  twilightProgress: number; // 0 = warm golden afternoon, 1 = lantern-lit evening
  scrollOrbit: number; // subtle parallax drift while reading
}

interface GebyokGateProps {
  textures: ProceduralTextures;
  motionRef: React.MutableRefObject<SceneMotionState>;
  reducedMotion: boolean;
  enableShadows: boolean;
}

const DOOR_WIDTH = 1.08;
const DOOR_HEIGHT = 2.68;
const THRESHOLD_Y = 0.24;

/** Creates an ornate hammered antique brass lotus-medallion clasp texture for the 3D door latch */
function createBrassClaspTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size * 0.42, size * 0.36, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, '#F0D79A');
    grad.addColorStop(0.55, '#BD954F');
    grad.addColorStop(1, '#6E4D1F');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#FFF0C6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    // Sculpted 8-petal Javanese kawung lotus engraving
    ctx.save();
    ctx.translate(size / 2, size / 2);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = 'rgba(58, 34, 14, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, -48, 13, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 198, 0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = '#F7E3B1';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function GebyokGate({
  textures,
  motionRef,
  reducedMotion,
  enableShadows,
}: GebyokGateProps) {
  const leftDoorPivot = useRef<THREE.Group>(null);
  const rightDoorPivot = useRef<THREE.Group>(null);
  const sealGroup = useRef<THREE.Group>(null);
  const swagLeftRef = useRef<THREE.Mesh>(null);
  const swagRightRef = useRef<THREE.Mesh>(null);
  const curtainLeftRef = useRef<THREE.Mesh>(null);
  const curtainRightRef = useRef<THREE.Mesh>(null);
  const melatiInstancesRef = useRef<THREE.InstancedMesh>(null);
  const wingMedallionInstancesRef = useRef<THREE.InstancedMesh>(null);

  const geometries = useMemo(() => {
    return {
      crown: createGebyokCrownGeometry(2.68, 0.72, 0.16),
      doorMedallion: createCarvedMedallionGeometry(0.24, 0.44, 0.032),
      wingMedallion: createCarvedMedallionGeometry(0.17, 0.28, 0.025),
      bracket: createCurvedBracketGeometry(0.42, 0.48, 0.08),
      umpak: createUmpakPedestalGeometry(0.27, 0.16, 0.34),
      swag: createDrapedSwagGeometry(2.02, 0.58, 0.34, 22),
      curtain: createHangingCurtainGeometry(0.42, 3.2, 0.45),
      melatiBud: new THREE.IcosahedronGeometry(0.028, 1),
    };
  }, []);

  const monogramTex = useMemo(() => createBrassClaspTexture(), []);

  const materials = useMemo(() => {
    const darkTeak = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9B6C49'),
      map: textures.teakMap,
      bumpMap: textures.teakBump,
      bumpScale: 0.032,
      roughness: 0.58,
      metalness: 0.06,
    });
    const deepCarvedTeak = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#865838'),
      map: textures.teakMap,
      bumpMap: textures.carvingBump,
      bumpScale: 0.068,
      roughness: 0.52,
      metalness: 0.09,
    });
    const trimTeak = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#664129'),
      map: textures.teakMap,
      bumpMap: textures.teakBump,
      bumpScale: 0.025,
      roughness: 0.62,
      metalness: 0.06,
    });
    const antiqueBrass = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D5B168'),
      roughness: 0.28,
      metalness: 0.84,
    });
    const sealFace = new THREE.MeshStandardMaterial({
      map: monogramTex,
      roughness: 0.3,
      metalness: 0.65,
      transparent: true,
      opacity: 1,
    });
    const stone = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#8F8374'),
      map: textures.stoneMap,
      bumpMap: textures.stoneBump,
      bumpScale: 0.032,
      roughness: 0.85,
      metalness: 0.04,
    });
    const ivoryFabric = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F5EDE0'),
      roughness: 0.85,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    const melatiWhite = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFFBF2'),
      emissive: new THREE.Color('#5C4B32'),
      emissiveIntensity: 0.24,
      roughness: 0.68,
      metalness: 0.0,
    });
    const roofTile = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#92533B'),
      map: textures.tileMap,
      bumpMap: textures.tileBump,
      bumpScale: 0.045,
      roughness: 0.78,
      metalness: 0.04,
    });

    return {
      darkTeak,
      deepCarvedTeak,
      trimTeak,
      antiqueBrass,
      sealFace,
      stone,
      ivoryFabric,
      melatiWhite,
      roofTile,
    };
  }, [textures, monogramTex]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
      monogramTex.dispose();
    };
  }, [geometries, materials, monogramTex]);

  // Populate instanced carved relief medallions across flanking gebyok panels
  const wingPanelCoords = useMemo(() => {
    const coords: Array<[number, number, number]> = [];
    const xs = [-2.95, -1.96, 1.96, 2.95];
    const ys = [0.88, 1.88, 2.74];
    for (const x of xs) {
      for (const y of ys) {
        coords.push([x, y, 0.075]);
      }
    }
    return coords;
  }, []);

  useEffect(() => {
    const inst = wingMedallionInstancesRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    wingPanelCoords.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(1, y > 2.4 ? 0.78 : 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
  }, [wingPanelCoords]);

  // Populate instanced ronce melati (strung jasmine blossoms) draping across eaves & pillars
  const melatiPoints = useMemo(() => {
    const pts: Array<{ pos: [number, number, number]; scale: number }> = [];
    // Twin catenary swags matching ivory drapes
    for (const side of [-1, 1]) {
      const startX = side * 0.04;
      const endX = side * 1.98;
      const count = 24;
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const x = THREE.MathUtils.lerp(startX, endX, t);
        const sag = Math.sin(t * Math.PI) * 0.56;
        const y = 3.74 - sag;
        pts.push({ pos: [x, y, 0.58 + Math.sin(t * Math.PI) * 0.05], scale: 0.92 + (i % 2) * 0.16 });
      }
      // Vertical hanging jasmine tassels beside outer columns
      for (let k = 0; k < 18; k++) {
        const y = 3.55 - k * 0.088;
        pts.push({ pos: [side * 1.86, y, 0.66], scale: 0.88 - k * 0.015 });
      }
      for (let k = 0; k < 13; k++) {
        const y = 3.52 - k * 0.082;
        pts.push({ pos: [side * 1.66, y, 0.62], scale: 0.8 - k * 0.015 });
      }
    }
    return pts;
  }, []);

  useEffect(() => {
    const inst = melatiInstancesRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    melatiPoints.forEach(({ pos, scale }, i) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
  }, [melatiPoints]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const { doorProgress, sealRelease } = motionRef.current;

    // Realistic door rotation strictly around outer vertical hinge axes, swinging inward (-Z).
    // Slight 4% asymmetry between left and right leaf gives natural human push inertia.
    const leftRatio = THREE.MathUtils.clamp(doorProgress * 1.03, 0, 1);
    const rightRatio = THREE.MathUtils.clamp((doorProgress - 0.03) / 0.97, 0, 1);
    const maxOpenAngle = 1.92; // ~110 degrees inward

    if (leftDoorPivot.current) {
      leftDoorPivot.current.rotation.y = leftRatio * maxOpenAngle;
    }
    if (rightDoorPivot.current) {
      rightDoorPivot.current.rotation.y = -rightRatio * maxOpenAngle;
    }

    // Center antique brass L&D seal gently unclasps and dissolves before doors swing wide
    if (sealGroup.current) {
      const s = THREE.MathUtils.clamp(sealRelease, 0, 1);
      sealGroup.current.visible = s < 0.99;
      sealGroup.current.position.set(0, THRESHOLD_Y + 1.38 + s * 0.08, 0.14 + s * 0.24);
      sealGroup.current.rotation.z = s * 0.22;
      sealGroup.current.scale.setScalar(1 - s * 0.24);
      materials.sealFace.opacity = Math.max(0, 1 - s * 1.25);
    }

    // Subtle idle tropical breeze on ivory wedding fabric drapes
    if (!reducedMotion) {
      const breeze = Math.sin(t * 0.75) * 0.022 + Math.sin(t * 1.32) * 0.01;
      if (swagLeftRef.current) swagLeftRef.current.rotation.x = breeze;
      if (swagRightRef.current) swagRightRef.current.rotation.x = breeze * 0.9 + 0.008;
      if (curtainLeftRef.current) curtainLeftRef.current.rotation.z = breeze * 0.65;
      if (curtainRightRef.current) curtainRightRef.current.rotation.z = -breeze * 0.65;
    }
  });

  const renderDoorLeaf = (side: 'left' | 'right') => {
    const dir = side === 'left' ? 1 : -1;
    const leafOffsetX = dir * (DOOR_WIDTH / 2 - 0.006);
    const handleX = dir * (DOOR_WIDTH - 0.16);
    const hingeX = dir * 0.04;

    return (
      <group>
        {/* Main carved recessed door body */}
        <mesh
          position={[leafOffsetX, DOOR_HEIGHT / 2, 0]}
          material={materials.darkTeak}
          castShadow={enableShadows}
          receiveShadow={enableShadows}
        >
          <boxGeometry args={[DOOR_WIDTH - 0.012, DOOR_HEIGHT, 0.082]} />
        </mesh>

        {/* Outer vertical stiles (beveled architectural thickness) */}
        <mesh position={[dir * 0.068, DOOR_HEIGHT / 2, 0.018]} material={materials.trimTeak}>
          <boxGeometry args={[0.125, DOOR_HEIGHT, 0.092]} />
        </mesh>
        <mesh position={[dir * (DOOR_WIDTH - 0.068), DOOR_HEIGHT / 2, 0.018]} material={materials.trimTeak}>
          <boxGeometry args={[0.125, DOOR_HEIGHT, 0.092]} />
        </mesh>

        {/* Authentic Javanese center astragal cover batten on right door leaf to seal center seam */}
        {side === 'right' && (
          <mesh position={[dir * DOOR_WIDTH, DOOR_HEIGHT / 2, 0.032]} material={materials.trimTeak}>
            <boxGeometry args={[0.055, DOOR_HEIGHT - 0.02, 0.048]} />
          </mesh>
        )}

        {/* Top, middle, and bottom horizontal rails */}
        <mesh position={[leafOffsetX, DOOR_HEIGHT - 0.12, 0.018]} material={materials.trimTeak}>
          <boxGeometry args={[DOOR_WIDTH - 0.02, 0.22, 0.092]} />
        </mesh>
        <mesh position={[leafOffsetX, 1.1, 0.018]} material={materials.trimTeak}>
          <boxGeometry args={[DOOR_WIDTH - 0.02, 0.14, 0.092]} />
        </mesh>
        <mesh position={[leafOffsetX, 0.15, 0.018]} material={materials.trimTeak}>
          <boxGeometry args={[DOOR_WIDTH - 0.02, 0.28, 0.092]} />
        </mesh>

        {/* Upper recessed carved sulur relief panel */}
        <mesh position={[leafOffsetX, 1.88, 0.044]} material={materials.deepCarvedTeak}>
          <boxGeometry args={[DOOR_WIDTH - 0.28, 1.32, 0.024]} />
        </mesh>
        {/* Lower recessed carved relief panel */}
        <mesh position={[leafOffsetX, 0.65, 0.044]} material={materials.deepCarvedTeak}>
          <boxGeometry args={[DOOR_WIDTH - 0.28, 0.7, 0.024]} />
        </mesh>

        {/* Sculpted extruded lotus-gunungan carved centerpiece medallion on each door */}
        <mesh
          geometry={geometries.doorMedallion}
          material={materials.deepCarvedTeak}
          position={[leafOffsetX, 1.44, 0.056]}
          castShadow={enableShadows}
        />

        {/* Forged antique brass rosette backplate + hanging pull ring handle */}
        <group position={[handleX, 1.38, 0.078]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.antiqueBrass}>
            <cylinderGeometry args={[0.065, 0.078, 0.022, 16]} />
          </mesh>
          <mesh position={[0, -0.055, 0.026]} material={materials.antiqueBrass}>
            <torusGeometry args={[0.052, 0.011, 10, 20]} />
          </mesh>
          {/* Decorative brass stud nails along inner rail */}
          <mesh position={[0, 0.42, -0.008]} material={materials.antiqueBrass}>
            <sphereGeometry args={[0.014, 8, 8]} />
          </mesh>
          <mesh position={[0, -0.44, -0.008]} material={materials.antiqueBrass}>
            <sphereGeometry args={[0.014, 8, 8]} />
          </mesh>
        </group>

        {/* Visible forged antique brass outer hinge straps */}
        {[0.42, 1.35, 2.28].map((hy) => (
          <mesh
            key={hy}
            position={[hingeX, hy, 0.052]}
            material={materials.antiqueBrass}
          >
            <boxGeometry args={[0.09, 0.055, 0.026]} />
          </mesh>
        ))}
      </group>
    );
  };

  return (
    <group name="gebyok-entrance">
      {/* Stepped weathered andesite stone entrance landing */}
      <mesh
        position={[0, 0.12, 0.45]}
        material={materials.stone}
        receiveShadow={enableShadows}
      >
        <boxGeometry args={[7.8, 0.24, 2.3]} />
      </mesh>
      <mesh
        position={[0, 0.06, 1.72]}
        material={materials.stone}
        receiveShadow={enableShadows}
      >
        <boxGeometry args={[6.4, 0.12, 0.65]} />
      </mesh>

      {/* Left Door Leaf — hinged strictly on outer left edge (-DOOR_WIDTH) */}
      <group ref={leftDoorPivot} position={[-DOOR_WIDTH, THRESHOLD_Y, 0]}>
        {renderDoorLeaf('left')}
      </group>

      {/* Right Door Leaf — hinged strictly on outer right edge (+DOOR_WIDTH) */}
      <group ref={rightDoorPivot} position={[DOOR_WIDTH, THRESHOLD_Y, 0]}>
        {renderDoorLeaf('right')}
      </group>

      {/* Removable Antique Brass L&D Monogram Clasp Seal */}
      <group ref={sealGroup} position={[0, THRESHOLD_Y + 1.38, 0.14]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.antiqueBrass}>
          <cylinderGeometry args={[0.165, 0.175, 0.024, 28]} />
        </mesh>
        <mesh position={[0, 0, 0.014]} material={materials.sealFace}>
          <circleGeometry args={[0.15, 28]} />
        </mesh>
      </group>

      {/* Heavy Carved Door Jambs (Kusen Pintu) */}
      {[-1.18, 1.18].map((jx) => (
        <group key={jx} position={[jx, THRESHOLD_Y, 0]}>
          <mesh position={[0, 1.48, 0.02]} material={materials.trimTeak} castShadow={enableShadows}>
            <boxGeometry args={[0.2, 2.98, 0.22]} />
          </mesh>
          <mesh position={[0, 0.18, 0.03]} material={materials.darkTeak}>
            <boxGeometry args={[0.26, 0.36, 0.26]} />
          </mesh>
          <mesh position={[0, 2.94, 0.04]} material={materials.darkTeak}>
            <boxGeometry args={[0.28, 0.22, 0.28]} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Javanese Gunungan / Sulur Arched Lintel Crown over the doors */}
      <mesh
        geometry={geometries.crown}
        material={materials.deepCarvedTeak}
        position={[0, THRESHOLD_Y + DOOR_HEIGHT - 0.1, 0.04]}
        castShadow={enableShadows}
      />

      {/* Horizontal Carved Top Beam (Blandar) & Solid Carved Transom Wall above Arch */}
      <mesh position={[0, 3.74, 0.02]} material={materials.trimTeak} castShadow={enableShadows}>
        <boxGeometry args={[7.9, 0.24, 0.28]} />
      </mesh>
      <mesh position={[0, 3.32, -0.02]} material={materials.deepCarvedTeak}>
        <boxGeometry args={[7.7, 0.78, 0.12]} />
      </mesh>
      {/* Carved horizontal transom molding strip */}
      <mesh position={[0, 2.95, 0.04]} material={materials.trimTeak}>
        <boxGeometry args={[7.7, 0.12, 0.16]} />
      </mesh>

      {/* Flanking Carved Gebyok Wall Wings (Left & Right) */}
      {[-2.46, 2.46].map((wx) => (
        <group key={wx} position={[wx, THRESHOLD_Y, -0.02]}>
          {/* Solid teak backing wall */}
          <mesh position={[0, 1.56, 0]} material={materials.darkTeak} receiveShadow={enableShadows}>
            <boxGeometry args={[2.38, 3.12, 0.12]} />
          </mesh>
          {/* Vertical mullion divider */}
          <mesh position={[0, 1.56, 0.04]} material={materials.trimTeak}>
            <boxGeometry args={[0.14, 3.12, 0.14]} />
          </mesh>
          {/* Horizontal carved cross rails */}
          {[0.12, 1.18, 2.24, 3.04].map((ry) => (
            <mesh key={ry} position={[0, ry, 0.04]} material={materials.trimTeak}>
              <boxGeometry args={[2.38, 0.12, 0.14]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Instanced Carved Relief Medallions across the Gebyok Side Panels */}
      <instancedMesh
        ref={wingMedallionInstancesRef}
        args={[geometries.wingMedallion, materials.deepCarvedTeak, wingPanelCoords.length]}
      />

      {/* Outer Entrance Verandah Teak Pillars (Soko Depan) with Carved Stone Umpak */}
      {[-2.02, 2.02].map((px) => {
        const dir = px < 0 ? 1 : -1;
        return (
          <group key={px} position={[px, THRESHOLD_Y, 0.62]}>
            {/* Carved chamfered stone umpak base */}
            <mesh geometry={geometries.umpak} material={materials.stone} castShadow={enableShadows} />
            {/* Teak pillar shaft */}
            <mesh position={[0, 1.98, 0]} material={materials.darkTeak} castShadow={enableShadows}>
              <boxGeometry args={[0.24, 3.3, 0.24]} />
            </mesh>
            {/* Carved base & capital relief collars */}
            <mesh position={[0, 0.62, 0]} material={materials.deepCarvedTeak}>
              <boxGeometry args={[0.27, 0.56, 0.27]} />
            </mesh>
            <mesh position={[0, 3.38, 0]} material={materials.deepCarvedTeak}>
              <boxGeometry args={[0.28, 0.42, 0.28]} />
            </mesh>
            {/* Curved carved wooden knee brackets (Bahu Danyang) */}
            <mesh
              geometry={geometries.bracket}
              material={materials.trimTeak}
              position={[dir * 0.1, 3.58, 0]}
              scale={[dir, 1, 1]}
            />
          </group>
        );
      })}

      {/* Overhanging Carved Entrance Roof Eaves (Atap Tratak Gebyok) */}
      <group position={[0, 3.86, 0.48]}>
        <mesh position={[0, 0.06, 0.12]} material={materials.trimTeak} castShadow={enableShadows}>
          <boxGeometry args={[7.9, 0.22, 1.38]} />
        </mesh>
        <mesh
          position={[0, 0.42, 0.2]}
          rotation={[0.38, 0, 0]}
          material={materials.roofTile}
          castShadow={enableShadows}
        >
          <boxGeometry args={[8.1, 0.14, 1.85]} />
        </mesh>
        {/* Exposed wooden rafters under the eaves */}
        {[-3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2].map((rx) => (
          <mesh key={rx} position={[rx, -0.05, 0.22]} material={materials.darkTeak}>
            <boxGeometry args={[0.08, 0.1, 1.35]} />
          </mesh>
        ))}
      </group>

      {/* Draped Ivory Wedding Silk Swags & Pillar Curtains */}
      <mesh
        ref={swagLeftRef}
        geometry={geometries.swag}
        material={materials.ivoryFabric}
        position={[-1.0, 3.74, 0.54]}
      />
      <mesh
        ref={swagRightRef}
        geometry={geometries.swag}
        material={materials.ivoryFabric}
        position={[1.0, 3.74, 0.54]}
      />
      <mesh
        ref={curtainLeftRef}
        geometry={geometries.curtain}
        material={materials.ivoryFabric}
        position={[-1.82, 2.08, 0.56]}
        rotation={[0, 0.22, 0]}
      />
      <mesh
        ref={curtainRightRef}
        geometry={geometries.curtain}
        material={materials.ivoryFabric}
        position={[1.82, 2.08, 0.56]}
        rotation={[0, -0.22, 0]}
      />

      {/* Instanced Ronce Melati (Hanging White Jasmine Garlands) */}
      <instancedMesh
        ref={melatiInstancesRef}
        args={[geometries.melatiBud, materials.melatiWhite, melatiPoints.length]}
      />
    </group>
  );
}
