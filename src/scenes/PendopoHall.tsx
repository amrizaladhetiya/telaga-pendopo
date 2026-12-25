import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProceduralTextures } from './textures';
import type { SceneMotionState } from './GebyokGate';
import {
  createCurvedBracketGeometry,
  createHangingCurtainGeometry,
  createJogloRoofTierGeometry,
  createUmpakPedestalGeometry,
} from './geometry';

interface PendopoHallProps {
  textures: ProceduralTextures;
  motionRef: React.MutableRefObject<SceneMotionState>;
  reducedMotion: boolean;
  enableShadows: boolean;
}

const PENDOPO_Z = -12.6;

export function PendopoHall({
  textures,
  motionRef,
  reducedMotion,
  enableShadows,
}: PendopoHallProps) {
  const centerLanternLightRef = useRef<THREE.PointLight>(null);
  const perimeterLanternLightRef = useRef<THREE.PointLight>(null);
  const curtainRefs = useRef<Array<THREE.Mesh | null>>([]);

  const geometries = useMemo(() => {
    return {
      umpakLarge: createUmpakPedestalGeometry(0.28, 0.17, 0.36),
      umpakSmall: createUmpakPedestalGeometry(0.22, 0.135, 0.28),
      lowerRoof: createJogloRoofTierGeometry(5.3, 5.3, 2.25, 2.25, 1.42, 0.18, 7),
      upperRoof: createJogloRoofTierGeometry(2.38, 2.38, 0.42, 0.18, 2.48, 0.26, 8),
      bracket: createCurvedBracketGeometry(0.45, 0.5, 0.085),
      curtain: createHangingCurtainGeometry(0.68, 2.72, 0.4),
    };
  }, []);

  const materials = useMemo(() => {
    const teak = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#956746'),
      map: textures.teakMap,
      bumpMap: textures.teakBump,
      bumpScale: 0.026,
      roughness: 0.58,
      metalness: 0.06,
    });
    const darkTeak = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#66412A'),
      map: textures.teakMap,
      bumpMap: textures.teakBump,
      bumpScale: 0.024,
      roughness: 0.62,
      metalness: 0.06,
    });
    const carvedTeak = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#845739'),
      map: textures.teakMap,
      bumpMap: textures.carvingBump,
      bumpScale: 0.056,
      roughness: 0.54,
      metalness: 0.08,
    });
    const teakFloor = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9B6D49'),
      map: textures.teakMap,
      bumpMap: textures.teakBump,
      bumpScale: 0.018,
      roughness: 0.42,
      metalness: 0.08,
    });
    const stone = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#7C7265'),
      map: textures.stoneMap,
      bumpMap: textures.stoneBump,
      bumpScale: 0.032,
      roughness: 0.86,
      metalness: 0.04,
    });
    const roofTile = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#A25B40'),
      map: textures.tileMap,
      bumpMap: textures.tileBump,
      bumpScale: 0.052,
      roughness: 0.78,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const antiqueBrass = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D4AF64'),
      roughness: 0.3,
      metalness: 0.84,
    });
    const lanternGlow = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFF0C8'),
      emissive: new THREE.Color('#FFAD44'),
      emissiveIntensity: 1.75,
      roughness: 0.22,
      metalness: 0.05,
    });
    const ivoryCurtain = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F5EDE0'),
      roughness: 0.86,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    return {
      teak,
      darkTeak,
      carvedTeak,
      teakFloor,
      stone,
      roofTile,
      antiqueBrass,
      lanternGlow,
      ivoryCurtain,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  // Four central Soko Guru pillar coordinates
  const sokoGuruCoords: Array<[number, number]> = [
    [-1.68, -1.68],
    [1.68, -1.68],
    [-1.68, 1.68],
    [1.68, 1.68],
  ];

  // Twelve perimeter Soko Pengarak verandah columns
  const perimeterCoords: Array<[number, number]> = [
    [-3.85, -3.85],
    [-1.3, -3.85],
    [1.3, -3.85],
    [3.85, -3.85],
    [-3.85, 3.85],
    [-1.3, 3.85],
    [1.3, 3.85],
    [3.85, 3.85],
    [-3.85, -1.3],
    [-3.85, 1.3],
    [3.85, -1.3],
    [3.85, 1.3],
  ];

  const hangingLanternCoords: Array<[number, number, number]> = [
    [-2.55, 3.12, 2.55],
    [2.55, 3.12, 2.55],
    [-2.55, 3.12, -2.55],
    [2.55, 3.12, -2.55],
  ];

  const cornerCurtains: Array<{ pos: [number, number, number]; rotY: number }> = [
    { pos: [-3.6, 2.15, 3.55], rotY: 0.65 },
    { pos: [3.6, 2.15, 3.55], rotY: -0.65 },
    { pos: [-1.52, 2.35, 1.66], rotY: 0.35 },
    { pos: [1.52, 2.35, 1.66], rotY: -0.35 },
  ];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const { twilightProgress } = motionRef.current;

    // Warm lanterns glow gently during afternoon and bloom richly into Scene 10 twilight
    const flicker = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.1 + Math.sin(t * 3.7) * 0.05;
    const emissiveStrength = THREE.MathUtils.lerp(1.75, 5.2, twilightProgress) + flicker;
    materials.lanternGlow.emissiveIntensity = emissiveStrength;

    if (centerLanternLightRef.current) {
      centerLanternLightRef.current.intensity =
        THREE.MathUtils.lerp(8.5, 34.0, twilightProgress) + flicker * 1.8;
    }
    if (perimeterLanternLightRef.current) {
      perimeterLanternLightRef.current.intensity =
        THREE.MathUtils.lerp(4.5, 16.5, twilightProgress) + flicker * 1.1;
    }

    if (!reducedMotion) {
      curtainRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const phase = idx * 1.3;
        mesh.rotation.z = Math.sin(t * 0.72 + phase) * 0.025;
        mesh.rotation.x = Math.cos(t * 0.56 + phase) * 0.018;
      });
    }
  });

  return (
    <group name="pendopo-joglo" position={[0, 0, PENDOPO_Z]}>
      {/* Raised Andesite Stone Batur Foundation & Broad Front Steps */}
      <mesh position={[0, 0.32, 0]} material={materials.stone} receiveShadow={enableShadows}>
        <boxGeometry args={[8.7, 0.64, 8.7]} />
      </mesh>
      {/* Polished Teak Pendopo Floor */}
      <mesh position={[0, 0.65, 0]} material={materials.teakFloor} receiveShadow={enableShadows}>
        <boxGeometry args={[8.4, 0.06, 8.4]} />
      </mesh>

      {/* Three Broad Front Entrance Steps Facing Courtyard */}
      <mesh position={[0, 0.44, 4.55]} material={materials.stone} receiveShadow={enableShadows}>
        <boxGeometry args={[3.4, 0.24, 0.46]} />
      </mesh>
      <mesh position={[0, 0.24, 4.92]} material={materials.stone} receiveShadow={enableShadows}>
        <boxGeometry args={[3.7, 0.22, 0.48]} />
      </mesh>
      <mesh position={[0, 0.08, 5.28]} material={materials.stone} receiveShadow={enableShadows}>
        <boxGeometry args={[4.0, 0.16, 0.44]} />
      </mesh>

      {/* Four Central Soko Guru Carved Teak Pillars */}
      {sokoGuruCoords.map(([x, z], idx) => (
        <group key={`guru-${idx}`} position={[x, 0.68, z]}>
          <mesh geometry={geometries.umpakLarge} material={materials.stone} castShadow={enableShadows} />
          <mesh position={[0, 2.02, 0]} material={materials.teak} castShadow={enableShadows}>
            <boxGeometry args={[0.26, 3.36, 0.26]} />
          </mesh>
          <mesh position={[0, 0.64, 0]} material={materials.carvedTeak}>
            <boxGeometry args={[0.29, 0.55, 0.29]} />
          </mesh>
          <mesh position={[0, 3.45, 0]} material={materials.carvedTeak}>
            <boxGeometry args={[0.32, 0.42, 0.32]} />
          </mesh>
        </group>
      ))}

      {/* Stepped Tumpangsari Interior Coffered Beams Crown */}
      {[0, 1, 2].map((tier) => {
        const span = 3.6 - tier * 0.34;
        const y = 4.24 + tier * 0.22;
        return (
          <group key={`tumpang-${tier}`} position={[0, y, 0]}>
            <mesh position={[0, 0, span / 2]} material={materials.darkTeak}>
              <boxGeometry args={[span + 0.24, 0.18, 0.2]} />
            </mesh>
            <mesh position={[0, 0, -span / 2]} material={materials.darkTeak}>
              <boxGeometry args={[span + 0.24, 0.18, 0.2]} />
            </mesh>
            <mesh position={[span / 2, 0, 0]} material={materials.darkTeak}>
              <boxGeometry args={[0.2, 0.18, span]} />
            </mesh>
            <mesh position={[-span / 2, 0, 0]} material={materials.darkTeak}>
              <boxGeometry args={[0.2, 0.18, span]} />
            </mesh>
          </group>
        );
      })}

      {/* Twelve Perimeter Soko Pengarak Columns & Ring Beams */}
      {perimeterCoords.map(([x, z], idx) => (
        <group key={`peri-${idx}`} position={[x, 0.68, z]}>
          <mesh geometry={geometries.umpakSmall} material={materials.stone} />
          <mesh position={[0, 1.54, 0]} material={materials.teak} castShadow={enableShadows}>
            <boxGeometry args={[0.19, 2.58, 0.19]} />
          </mesh>
          {/* Decorative wooden corner braces on the front 4 pillars */}
          {z > 3 && (
            <mesh
              geometry={geometries.bracket}
              material={materials.darkTeak}
              position={[x < 0 ? 0.08 : -0.08, 2.8, 0]}
              scale={[x < 0 ? 1 : -1, 1, 1]}
            />
          )}
        </group>
      ))}

      {/* Perimeter Eave Beams (Blandar Keliling) */}
      <mesh position={[0, 3.52, 3.85]} material={materials.darkTeak}>
        <boxGeometry args={[8.1, 0.22, 0.22]} />
      </mesh>
      <mesh position={[0, 3.52, -3.85]} material={materials.darkTeak}>
        <boxGeometry args={[8.1, 0.22, 0.22]} />
      </mesh>
      <mesh position={[-3.85, 3.52, 0]} material={materials.darkTeak}>
        <boxGeometry args={[0.22, 0.22, 8.1]} />
      </mesh>
      <mesh position={[3.85, 3.52, 0]} material={materials.darkTeak}>
        <boxGeometry args={[0.22, 0.22, 8.1]} />
      </mesh>

      {/* Authentic Two-Tier Curved Javanese Joglo Clay-Tile Roof */}
      <mesh
        geometry={geometries.lowerRoof}
        material={materials.roofTile}
        position={[0, 3.42, 0]}
        castShadow={enableShadows}
        receiveShadow={enableShadows}
      />
      <mesh
        geometry={geometries.upperRoof}
        material={materials.roofTile}
        position={[0, 4.78, 0]}
        castShadow={enableShadows}
      />

      {/* Sculpted Terracotta Crown Ridge (Wuwungan) & Finials */}
      <mesh position={[0, 7.32, 0]} material={materials.darkTeak}>
        <boxGeometry args={[0.96, 0.18, 0.24]} />
      </mesh>
      {[-0.42, 0, 0.42].map((fx) => (
        <mesh key={fx} position={[fx, 7.54, 0]} material={materials.antiqueBrass}>
          <coneGeometry args={[0.075, 0.34, 6]} />
        </mesh>
      ))}

      {/* Subtle Interior Carved Gebyok Pelaminan Backdrop at far edge of Pendopo */}
      <group position={[0, 0.68, -3.25]}>
        <mesh position={[0, 1.42, 0]} material={materials.carvedTeak}>
          <boxGeometry args={[3.8, 2.75, 0.12]} />
        </mesh>
        <mesh position={[0, 2.86, 0.04]} material={materials.darkTeak}>
          <boxGeometry args={[4.1, 0.2, 0.18]} />
        </mesh>
      </group>

      {/* Flowing Ivory Wedding Drapes Tied Around Pillars */}
      {cornerCurtains.map((c, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            curtainRefs.current[idx] = el;
          }}
          geometry={geometries.curtain}
          material={materials.ivoryCurtain}
          position={c.pos}
          rotation={[0, c.rotY, 0]}
        />
      ))}

      {/* Central Grand Hanging Antique Brass Open-Cage Chandelier (Lampu Robyong Pendopo) */}
      <group position={[0, 2.74, 0]}>
        <mesh position={[0, 1.18, 0]} material={materials.antiqueBrass}>
          <cylinderGeometry args={[0.02, 0.02, 1.9, 8]} />
        </mesh>
        {/* Top brass pagoda canopy */}
        <mesh position={[0, 0.56, 0]} material={materials.antiqueBrass}>
          <coneGeometry args={[0.3, 0.2, 10]} />
        </mesh>
        {/* Visible luminous frosted warm amber glass lantern core */}
        <mesh position={[0, 0.28, 0]} material={materials.lanternGlow}>
          <cylinderGeometry args={[0.17, 0.13, 0.42, 14]} />
        </mesh>
        {/* Four antique brass cage ribs */}
        {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang) => (
          <mesh
            key={ang}
            position={[Math.cos(ang) * 0.18, 0.28, Math.sin(ang) * 0.18]}
            material={materials.antiqueBrass}
          >
            <boxGeometry args={[0.024, 0.44, 0.024]} />
          </mesh>
        ))}
        {/* Lower brass finial dish */}
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI, 0, 0]} material={materials.antiqueBrass}>
          <coneGeometry args={[0.18, 0.16, 10]} />
        </mesh>
        <pointLight
          ref={centerLanternLightRef}
          position={[0, 0.22, 0]}
          color="#FFB85C"
          intensity={9.5}
          distance={22}
          decay={1.65}
        />
      </group>

      {/* Four Perimeter Open-Cage Hanging Brass Lanterns */}
      {hangingLanternCoords.map(([lx, ly, lz], idx) => (
        <group key={`lan-${idx}`} position={[lx, ly, lz]}>
          <mesh position={[0, 0.62, 0]} material={materials.antiqueBrass}>
            <cylinderGeometry args={[0.012, 0.012, 0.85, 6]} />
          </mesh>
          <mesh position={[0, 0.36, 0]} material={materials.antiqueBrass}>
            <coneGeometry args={[0.19, 0.14, 8]} />
          </mesh>
          <mesh position={[0, 0.18, 0]} material={materials.lanternGlow}>
            <cylinderGeometry args={[0.115, 0.088, 0.28, 12]} />
          </mesh>
          <mesh position={[0, 0.0, 0]} rotation={[Math.PI, 0, 0]} material={materials.antiqueBrass}>
            <coneGeometry args={[0.11, 0.1, 8]} />
          </mesh>
        </group>
      ))}
      {/* Single shared warm fill light representing perimeter lanterns (mobile GPU budget friendly) */}
      <pointLight
        ref={perimeterLanternLightRef}
        position={[0, 2.6, 2.6]}
        color="#FFAE52"
        intensity={2.6}
        distance={14}
        decay={1.9}
      />
    </group>
  );
}
