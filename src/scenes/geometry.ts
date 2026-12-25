import * as THREE from 'three';

/**
 * Custom architectural & botanical geometry builders for TELAGA Pendopo.
 * Keeps draw calls lean while avoiding unmodified primitive boxes/cylinders/spheres.
 */

/** Extruded carved Javanese doorway crown arch (Gunungan / Kala lintel relief) */
export function createGebyokCrownGeometry(width = 2.65, height = 0.72, depth = 0.16): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const shape = new THREE.Shape();

  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, height * 0.34);
  shape.bezierCurveTo(-hw * 0.86, height * 0.52, -hw * 0.62, height * 0.78, -hw * 0.34, height * 0.84);
  shape.bezierCurveTo(-hw * 0.16, height * 0.88, -hw * 0.08, height * 1.04, 0, height * 1.12);
  shape.bezierCurveTo(hw * 0.08, height * 1.04, hw * 0.16, height * 0.88, hw * 0.34, height * 0.84);
  shape.bezierCurveTo(hw * 0.62, height * 0.78, hw * 0.86, height * 0.52, hw, height * 0.34);
  shape.lineTo(hw, 0);

  // Inner curved doorway arch cutout underside
  shape.lineTo(hw * 0.84, 0);
  shape.bezierCurveTo(hw * 0.78, height * 0.34, hw * 0.42, height * 0.56, 0, height * 0.62);
  shape.bezierCurveTo(-hw * 0.42, height * 0.56, -hw * 0.78, height * 0.34, -hw * 0.84, 0);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 22,
  });
  geom.translate(0, 0, -depth / 2);
  geom.computeVertexNormals();
  return geom;
}

/** Extruded Javanese lotus-diamond relief plaque (Patra / Gunungan motif) for door leaves & panels */
export function createCarvedMedallionGeometry(radiusX = 0.24, radiusY = 0.46, depth = 0.032): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, radiusY);
  shape.bezierCurveTo(radiusX * 0.55, radiusY * 0.72, radiusX * 1.05, radiusY * 0.35, radiusX, 0);
  shape.bezierCurveTo(radiusX * 1.05, -radiusY * 0.35, radiusX * 0.55, -radiusY * 0.72, 0, -radiusY);
  shape.bezierCurveTo(-radiusX * 0.55, -radiusY * 0.72, -radiusX * 1.05, -radiusY * 0.35, -radiusX, 0);
  shape.bezierCurveTo(-radiusX * 1.05, radiusY * 0.35, -radiusX * 0.55, radiusY * 0.72, 0, radiusY);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geom.computeVertexNormals();
  return geom;
}

/** Curved carved wooden bracket (Bahu Danyang / Tumpangsari knee brace) */
export function createCurvedBracketGeometry(spanX = 0.46, dropY = 0.54, thickness = 0.085): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(spanX, 0);
  shape.lineTo(spanX, -0.1);
  shape.bezierCurveTo(spanX * 0.58, -0.12, 0.16, -dropY * 0.48, 0.1, -dropY);
  shape.lineTo(0, -dropY);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geom.translate(0, 0, -thickness / 2);
  geom.computeVertexNormals();
  return geom;
}

/** Tiered stone umpak pedestal (trapezoidal carved stone base for Javanese teak pillars) */
export function createUmpakPedestalGeometry(baseRadius = 0.27, topRadius = 0.165, height = 0.34): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(baseRadius, 0),
    new THREE.Vector2(baseRadius, height * 0.22),
    new THREE.Vector2(baseRadius * 0.9, height * 0.3),
    new THREE.Vector2(baseRadius * 0.85, height * 0.44),
    new THREE.Vector2(topRadius * 1.18, height * 0.68),
    new THREE.Vector2(topRadius * 1.06, height * 0.82),
    new THREE.Vector2(topRadius * 1.12, height * 0.9),
    new THREE.Vector2(topRadius, height),
    new THREE.Vector2(0.01, height),
  ];
  // 4 radial segments rotated 45 deg yields authentic chamfered square Javanese stone umpak!
  const geom = new THREE.LatheGeometry(pts, 8);
  geom.rotateY(Math.PI / 8);
  geom.computeVertexNormals();
  return geom;
}

/** Traditional Javanese hanging antique brass pendopo lantern silhouette */
export function createBrassLanternBodyGeometry(scale = 1): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.045, 0.04),
    new THREE.Vector2(0.11, 0.12),
    new THREE.Vector2(0.14, 0.24),
    new THREE.Vector2(0.16, 0.38),
    new THREE.Vector2(0.12, 0.48),
    new THREE.Vector2(0.19, 0.54),
    new THREE.Vector2(0.11, 0.62),
    new THREE.Vector2(0.045, 0.72),
    new THREE.Vector2(0.015, 0.78),
  ].map((p) => p.multiplyScalar(scale));

  const geom = new THREE.LatheGeometry(pts, 12);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Curved Javanese Joglo roof tier (hipped rectangular frustum with gentle concave flare).
 * Builds authentic curved Javanese eaves rather than a rigid linear pyramid.
 */
export function createJogloRoofTierGeometry(
  bottomHalfW: number,
  bottomHalfD: number,
  topHalfW: number,
  topHalfD: number,
  height: number,
  flareAmount = 0.22,
  rings = 8,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];

  // Build 4 distinct faces so UVs and normals are sharp along the 4 diagonal ridges
  let vertOffset = 0;
  for (let side = 0; side < 4; side++) {
    const cA = corners[side];
    const cB = corners[(side + 1) % 4];

    for (let r = 0; r <= rings; r++) {
      const t = r / rings; // 0 = eaves, 1 = crown
      // Concave Javanese sag curve: flatter near eaves, steeper toward crown
      const curvedT = Math.pow(t, 1 + flareAmount * 2.2);
      const y = curvedT * height;
      const hw = THREE.MathUtils.lerp(bottomHalfW, topHalfW, t);
      const hd = THREE.MathUtils.lerp(bottomHalfD, topHalfD, t);

      const ax = cA[0] * hw;
      const az = cA[1] * hd;
      const bx = cB[0] * hw;
      const bz = cB[1] * hd;

      positions.push(ax, y, az, bx, y, bz);
      uvs.push(0, t, 1, t);
    }

    for (let r = 0; r < rings; r++) {
      const row0 = vertOffset + r * 2;
      const row1 = row0 + 2;
      indices.push(row0, row0 + 1, row1 + 1);
      indices.push(row0, row1 + 1, row1);
    }

    vertOffset += (rings + 1) * 2;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/** Graceful catenary draped wedding fabric swag across pillars */
export function createDrapedSwagGeometry(
  spanWidth = 2.05,
  sagDepth = 0.62,
  ribbonThickness = 0.34,
  segments = 24,
): THREE.BufferGeometry {
  const geom = new THREE.PlaneGeometry(spanWidth, ribbonThickness, segments, 6);
  const pos = geom.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = x / (spanWidth / 2); // -1 to 1
    const v = (y + ribbonThickness / 2) / ribbonThickness; // 0 (bottom) to 1 (top)

    // Catenary sag deeper on lower edge to emulate pleated gathered silk
    const sag = (1 - u * u) * sagDepth * (0.55 + (1 - v) * 0.72);
    // Natural cloth pleats running along the swag
    const pleatZ = Math.sin(v * Math.PI * 5) * 0.045 + Math.cos(u * Math.PI * 2) * 0.03;
    const widthPinch = 0.42 + (1 - u * u) * 0.68;

    pos.setY(i, y * widthPinch - sag);
    pos.setZ(i, pleatZ);
  }

  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/** Sculpted vertical hanging ivory pillar curtain with organic soft folds */
export function createHangingCurtainGeometry(
  width = 0.44,
  height = 2.85,
  tieHeightRatio = 0.36,
): THREE.BufferGeometry {
  const geom = new THREE.PlaneGeometry(width, height, 10, 22);
  const pos = geom.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const v = (y + height / 2) / height; // 0 = floor, 1 = top beam
    const distFromTie = Math.abs(v - tieHeightRatio);
    const waistFactor = 0.42 + Math.min(1, distFromTie * 2.1) * 0.62;
    const pleat = Math.sin((x / width) * Math.PI * 5 + v * 1.4) * 0.055;
    const curveBack = (1 - v) * 0.08;

    pos.setX(i, x * waistFactor);
    pos.setZ(i, pleat + curveBack);
  }

  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/** Arched tropical leaf frond geometry (used with InstancedMesh for lush natural foliage) */
export function createTropicalFrondGeometry(length = 1.45, maxWidth = 0.46): THREE.BufferGeometry {
  const segsY = 12;
  const segsX = 4;
  const geom = new THREE.PlaneGeometry(maxWidth, length, segsX, segsY);
  const pos = geom.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = (y + length / 2) / length; // 0 = stem base, 1 = tip
    const u = x / (maxWidth / 2); // -1 to 1

    // Taper smoothly at stem and pointed tropical tip
    const profile = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const nx = x * (0.14 + profile * 0.94);

    // Graceful outward gravity arch + central midrib V-cup
    const archZ = Math.sin(t * Math.PI * 0.85) * 0.24 - t * t * 0.36;
    const vCup = Math.abs(u) * 0.055 * profile;

    // Subtle natural leaf serration ripple
    const ripple = Math.sin(t * 22) * 0.008 * Math.abs(u);

    pos.setX(i, nx);
    pos.setY(i, t * length);
    pos.setZ(i, archZ + vCup + ripple);
  }

  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}
