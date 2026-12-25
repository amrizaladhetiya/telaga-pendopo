import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProceduralTextures } from './textures';
import type { SceneMotionState } from './GebyokGate';
import { createTropicalFrondGeometry } from './geometry';

interface CourtyardGardenProps {
  textures: ProceduralTextures;
  motionRef: React.MutableRefObject<SceneMotionState>;
  reducedMotion: boolean;
  enableShadows: boolean;
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTwilight;
  varying vec3 vWorldPosition;

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y * 0.85 + 0.14, 0.0, 1.0);

    // Warm Javanese golden-hour sky palette
    vec3 dayHorizon = vec3(0.95, 0.78, 0.56);
    vec3 dayMid = vec3(0.66, 0.63, 0.56);
    vec3 dayZenith = vec3(0.24, 0.36, 0.36);

    // Peaceful evening lantern twilight palette
    vec3 duskHorizon = vec3(0.27, 0.19, 0.16);
    vec3 duskMid = vec3(0.11, 0.16, 0.18);
    vec3 duskZenith = vec3(0.05, 0.09, 0.11);

    vec3 horizon = mix(dayHorizon, duskHorizon, uTwilight);
    vec3 mid = mix(dayMid, duskMid, uTwilight);
    vec3 zenith = mix(dayZenith, duskZenith, uTwilight);

    vec3 col = mix(horizon, mid, smoothstep(0.0, 0.34, h));
    col = mix(col, zenith, smoothstep(0.28, 0.88, h));

    // Soft late-afternoon sun glow behind left-back Central Java hills
    vec3 sunDir = normalize(vec3(-0.55, mix(0.24, 0.04, uTwilight), -0.82));
    float sunDot = max(dot(dir, sunDir), 0.0);
    float sunHalo = pow(sunDot, 10.0) * mix(0.52, 0.12, uTwilight);
    float sunCore = pow(sunDot, 96.0) * mix(0.65, 0.05, uTwilight);
    col += vec3(1.0, 0.82, 0.52) * (sunHalo + sunCore);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Builds an organic Central Java misty mountain ridge silhouette */
function createMountainRidgeGeometry(width: number, maxHeight: number, seed: number): THREE.BufferGeometry {
  const segs = 48;
  const geom = new THREE.PlaneGeometry(width, maxHeight, segs, 2);
  const pos = geom.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    if (y > 0) {
      const nx = x / (width * 0.5);
      // Graceful volcanic peak silhouettes inspired by Merbabu / Ungaran in Central Java
      const peakA = Math.exp(-Math.pow((nx - 0.28) * 3.1, 2)) * maxHeight * 0.92;
      const peakB = Math.exp(-Math.pow((nx + 0.36) * 2.4, 2)) * maxHeight * 0.68;
      const undulation =
        Math.sin(nx * 5.2 + seed) * maxHeight * 0.12 +
        Math.cos(nx * 11.4 + seed * 1.7) * maxHeight * 0.045;
      const ridgeH = Math.max(maxHeight * 0.14, peakA + peakB + undulation);
      pos.setY(i, ridgeH);
    } else {
      pos.setY(i, -1.5);
    }
  }

  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

interface FrondTransform {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
  phase: number;
  isForeground: boolean;
}

export function CourtyardGarden({
  textures,
  motionRef,
  reducedMotion,
  enableShadows,
}: CourtyardGardenProps) {
  const frondMeshRef = useRef<THREE.InstancedMesh>(null);
  const waterMeshRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const skyUniforms = useMemo(
    () => ({
      uTwilight: { value: 0 },
    }),
    [],
  );

  const geometries = useMemo(() => {
    return {
      frond: createTropicalFrondGeometry(1.42, 0.44),
      mountainNear: createMountainRidgeGeometry(88, 13.5, 1.2),
      mountainFar: createMountainRidgeGeometry(118, 19.5, 3.7),
    };
  }, []);

  const materials = useMemo(() => {
    const sky = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
    });

    const water = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1B2C26'),
      normalMap: textures.waterNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.12,
      metalness: 0.68,
      emissive: new THREE.Color('#2D2114'),
      emissiveIntensity: 0.22,
    });

    const ground = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#273628'),
      roughness: 0.94,
      metalness: 0.02,
    });

    const stone = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#8A7F71'),
      map: textures.stoneMap,
      bumpMap: textures.stoneBump,
      bumpScale: 0.03,
      roughness: 0.84,
      metalness: 0.05,
    });

    const darkStone = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#574F46'),
      map: textures.stoneMap,
      bumpMap: textures.stoneBump,
      bumpScale: 0.028,
      roughness: 0.86,
      metalness: 0.04,
    });

    const foliage = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#34684B'),
      roughness: 0.68,
      metalness: 0.03,
      side: THREE.DoubleSide,
    });

    const trunk = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4A3628'),
      roughness: 0.92,
      metalness: 0.02,
    });

    const bollardGlow = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFE4AE'),
      emissive: new THREE.Color('#F3A645'),
      emissiveIntensity: 1.1,
      roughness: 0.3,
    });

    const mountainNear = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#31443D'),
      transparent: true,
      opacity: 0.86,
      fog: true,
    });

    const mountainFar = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#4B5854'),
      transparent: true,
      opacity: 0.62,
      fog: true,
    });

    return {
      sky,
      water,
      ground,
      stone,
      darkStone,
      foliage,
      trunk,
      bollardGlow,
      mountainNear,
      mountainFar,
    };
  }, [skyUniforms, textures]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  // Curated layered botanical placement:
  // 1) Foreground framing foliage around the gebyok edges (never blocks center door or copy)
  // 2) Midground garden edges flanking the reflective telaga pool
  // 3) Background tropical palm & frangipani clusters behind & beside the pendopo
  const fronds = useMemo<FrondTransform[]>(() => {
    const items: FrondTransform[] = [];

    const addRosette = (
      cx: number,
      cy: number,
      cz: number,
      count: number,
      baseScale: number,
      tiltRange: [number, number],
      isForeground: boolean,
      seedOffset: number,
    ) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + seedOffset;
        const tilt =
          tiltRange[0] + ((i * 37) % 10) / 10 * (tiltRange[1] - tiltRange[0]);
        const s = baseScale * (0.82 + ((i * 19) % 7) * 0.06);
        items.push({
          pos: [cx, cy, cz],
          rot: [tilt, angle, 0],
          scale: [s, s * 1.15, s],
          phase: seedOffset + i * 0.8,
          isForeground,
        });
      }
    };

    // Foreground left & right framing foliage framing the outer gebyok silhouette softly
    addRosette(-2.68, 0.14, 2.35, 8, 1.05, [0.76, 1.24], true, 0.4);
    addRosette(2.68, 0.14, 2.35, 8, 1.05, [0.76, 1.24], true, 1.9);
    // Upper corner overhanging tropical palm fronds gently framing top left/right
    addRosette(-2.92, 4.12, 2.08, 6, 1.15, [1.42, 1.82], true, 2.6);
    addRosette(2.92, 4.16, 2.02, 6, 1.15, [1.42, 1.82], true, 4.1);

    // Midground lush tropical garden foliage lining both courtyard edges & behind pendopo
    const midClusters: Array<[number, number, number, number]> = [
      [-4.2, 0.1, -2.5, 1.18],
      [4.2, 0.1, -2.5, 1.18],
      [-5.1, 0.1, -5.6, 1.3],
      [5.1, 0.1, -5.6, 1.3],
      [-5.8, 0.1, -9.0, 1.36],
      [5.8, 0.1, -9.0, 1.36],
      [-6.2, 0.1, -13.2, 1.44],
      [6.2, 0.1, -13.2, 1.44],
      [-4.8, 0.2, -17.8, 1.55],
      [0.0, 0.2, -19.2, 1.6],
      [4.8, 0.2, -17.8, 1.55],
      [-9.5, 0.2, -16.5, 1.65],
      [9.5, 0.2, -16.5, 1.65],
    ];
    midClusters.forEach(([x, y, z, sc], idx) => {
      addRosette(x, y, z, 8, sc, [0.82, 1.34], false, idx * 1.13);
    });

    // Tall graceful tropical palm crowns fanning outward behind and flanking the Pendopo
    const palmCrowns: Array<[number, number, number, number]> = [
      [-7.4, 6.4, -17.5, 1.95],
      [-5.2, 7.2, -20.5, 2.05],
      [6.8, 6.1, -16.8, 1.88],
      [8.6, 7.6, -21.2, 2.15],
      [0.6, 7.9, -23.4, 1.9],
    ];
    palmCrowns.forEach(([x, y, z, sc], idx) => {
      for (let i = 0; i < 11; i++) {
        const angle = (i / 11) * Math.PI * 2 + idx * 0.7;
        const tilt = 1.12 + ((i * 31) % 10) / 10 * 0.68; // open outward & droop gracefully
        items.push({
          pos: [x, y, z],
          rot: [tilt, angle, 0],
          scale: [sc * 0.62, sc * 1.48, sc * 0.9],
          phase: idx * 2.1 + i * 0.6,
          isForeground: false,
        });
      }
    });

    return items;
  }, []);

  // Subtle color variation per frond instance (deep forest green #183D34 -> sunlit tropical leaf)
  useEffect(() => {
    const inst = frondMeshRef.current;
    if (!inst) return;
    const baseA = new THREE.Color('#183D34');
    const baseB = new THREE.Color('#2E593E');
    const baseC = new THREE.Color('#3F6741');
    const col = new THREE.Color();

    fronds.forEach((f, idx) => {
      dummy.position.set(f.pos[0], f.pos[1], f.pos[2]);
      dummy.rotation.set(f.rot[0], f.rot[1], f.rot[2]);
      dummy.scale.set(f.scale[0], f.scale[1], f.scale[2]);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);

      const mixT = (idx * 29) % 10 / 10;
      if (mixT < 0.5) {
        col.copy(baseA).lerp(baseB, mixT * 2);
      } else {
        col.copy(baseB).lerp(baseC, (mixT - 0.5) * 2);
      }
      inst.setColorAt(idx, col);
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  }, [fronds, dummy]);

  // Stepped flagstone pathway leading from Gebyok gate across the reflecting Telaga to Pendopo stairs
  const steppingStones = useMemo(() => {
    const stones: Array<{ x: number; z: number; w: number; d: number }> = [];
    for (let i = 0; i < 11; i++) {
      const z = -1.05 - i * 0.68;
      const offsetX = i % 2 === 0 ? -0.04 : 0.04;
      stones.push({
        x: offsetX,
        z,
        w: 1.92 - (i % 3) * 0.08,
        d: 0.52,
      });
    }
    return stones;
  }, []);

  // Stone garden bollard lanterns lining the pathway
  const gardenBollards: Array<[number, number]> = [
    [-1.78, -2.35],
    [1.78, -2.35],
    [-1.78, -5.05],
    [1.78, -5.05],
    [-1.78, -7.65],
    [1.78, -7.65],
  ];

  // Tall palm trunks corresponding to background crowns
  const palmTrunks: Array<{ pos: [number, number, number]; tiltZ: number; height: number }> = [
    { pos: [-7.4, 3.2, -17.5], tiltZ: 0.09, height: 6.8 },
    { pos: [-5.2, 3.6, -20.5], tiltZ: -0.06, height: 7.6 },
    { pos: [6.8, 3.05, -16.8], tiltZ: -0.1, height: 6.4 },
    { pos: [8.6, 3.8, -21.2], tiltZ: 0.07, height: 8.0 },
    { pos: [0.6, 3.95, -23.4], tiltZ: -0.04, height: 8.2 },
  ];

  const dayMountainNear = useMemo(() => new THREE.Color('#344A42'), []);
  const duskMountainNear = useMemo(() => new THREE.Color('#131F1E'), []);
  const dayMountainFar = useMemo(() => new THREE.Color('#5A6660'), []);
  const duskMountainFar = useMemo(() => new THREE.Color('#1B2527'), []);
  const dayWaterEmissive = useMemo(() => new THREE.Color('#2E2316'), []);
  const duskWaterEmissive = useMemo(() => new THREE.Color('#472A12'), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const { twilightProgress } = motionRef.current;

    // Update sky twilight uniform
    skyUniforms.uTwilight.value = twilightProgress;

    // Mountain atmospheric twilight tinting
    materials.mountainNear.color.copy(dayMountainNear).lerp(duskMountainNear, twilightProgress);
    materials.mountainFar.color.copy(dayMountainFar).lerp(duskMountainFar, twilightProgress);

    // Pathway stone lanterns brighten warmly in evening twilight
    materials.bollardGlow.emissiveIntensity = THREE.MathUtils.lerp(0.85, 3.8, twilightProgress);

    // Water reflects warm amber glow from evening pendopo lanterns
    materials.water.emissive.copy(dayWaterEmissive).lerp(duskWaterEmissive, twilightProgress);
    materials.water.emissiveIntensity = THREE.MathUtils.lerp(0.16, 0.52, twilightProgress);

    if (!reducedMotion) {
      // Slow serene water surface drift
      textures.waterNormal.offset.x = t * 0.012;
      textures.waterNormal.offset.y = t * 0.008;

      // Subtle breeze on foreground & midground tropical fronds
      const inst = frondMeshRef.current;
      if (inst) {
        for (let i = 0; i < fronds.length; i++) {
          const f = fronds[i];
          const amp = f.isForeground ? 0.042 : 0.028;
          const swayX = Math.sin(t * 0.78 + f.phase) * amp;
          const swayZ = Math.cos(t * 0.61 + f.phase) * (amp * 0.7);
          dummy.position.set(f.pos[0], f.pos[1], f.pos[2]);
          dummy.rotation.set(f.rot[0] + swayX, f.rot[1], f.rot[2] + swayZ);
          dummy.scale.set(f.scale[0], f.scale[1], f.scale[2]);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group name="courtyard-garden">
      {/* Golden-Hour to Evening Twilight Sky Dome */}
      <mesh material={materials.sky} scale={[-1, 1, 1]}>
        <sphereGeometry args={[78, 24, 16]} />
      </mesh>

      {/* Misty Central Java Mountain Horizon Layers */}
      <mesh
        geometry={geometries.mountainFar}
        material={materials.mountainFar}
        position={[0, 0.5, -56]}
      />
      <mesh
        geometry={geometries.mountainNear}
        material={materials.mountainNear}
        position={[0, 0.1, -39]}
      />

      {/* Surrounding Garden Ground Plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.06, -10]}
        material={materials.ground}
        receiveShadow={enableShadows}
      >
        <planeGeometry args={[74, 68]} />
      </mesh>

      {/* Reflective Telaga Courtyard Pool */}
      <mesh
        ref={waterMeshRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, -9.8]}
        material={materials.water}
        receiveShadow={enableShadows}
      >
        <planeGeometry args={[17.5, 19.2]} />
      </mesh>

      {/* Stone Pool Curbing Edges */}
      <mesh position={[-8.85, 0.08, -9.8]} material={materials.darkStone}>
        <boxGeometry args={[0.35, 0.18, 19.4]} />
      </mesh>
      <mesh position={[8.85, 0.08, -9.8]} material={materials.darkStone}>
        <boxGeometry args={[0.35, 0.18, 19.4]} />
      </mesh>

      {/* Weathered Andesite Stepping Stone Pathway over Telaga */}
      {steppingStones.map((st, idx) => (
        <mesh
          key={idx}
          position={[st.x, 0.055, st.z]}
          material={materials.stone}
          receiveShadow={enableShadows}
        >
          <boxGeometry args={[st.w, 0.11, st.d]} />
        </mesh>
      ))}

      {/* Carved Andesite Garden Bollard Lanterns along the Walkway */}
      {gardenBollards.map(([bx, bz], idx) => (
        <group key={`bollard-${idx}`} position={[bx, 0.0, bz]}>
          <mesh position={[0, 0.24, 0]} material={materials.darkStone}>
            <boxGeometry args={[0.28, 0.48, 0.28]} />
          </mesh>
          <mesh position={[0, 0.58, 0]} material={materials.bollardGlow}>
            <boxGeometry args={[0.16, 0.22, 0.16]} />
          </mesh>
          <mesh position={[0, 0.74, 0]} material={materials.darkStone}>
            <coneGeometry args={[0.25, 0.18, 4]} />
          </mesh>
        </group>
      ))}

      {/* Background Palm Trunks */}
      {palmTrunks.map((p, idx) => (
        <mesh
          key={`palm-${idx}`}
          position={p.pos}
          rotation={[0, 0, p.tiltZ]}
          material={materials.trunk}
        >
          <cylinderGeometry args={[0.11, 0.2, p.height, 8]} />
        </mesh>
      ))}

      {/* Single InstancedMesh for ALL Foreground, Midground & Background Tropical Fronds */}
      <instancedMesh
        ref={frondMeshRef}
        args={[geometries.frond, materials.foliage, fronds.length]}
      />
    </group>
  );
}
