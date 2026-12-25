import * as THREE from 'three';

export interface ProceduralTextures {
  teakMap: THREE.CanvasTexture;
  teakBump: THREE.CanvasTexture;
  carvingBump: THREE.CanvasTexture;
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  tileMap: THREE.CanvasTexture;
  tileBump: THREE.CanvasTexture;
  waterNormal: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas unavailable for procedural textures');
  }
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic pseudo-random helper so textures look identical on every render */
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createTeakTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const w = 512;
  const h = 512;
  const [cColor, ctx] = makeCanvas(w, h);
  const [cBump, bctx] = makeCanvas(w, h);
  const rand = seededRandom(4109);

  // Rich warm luminous Javanese golden-hour teak wood base
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#6E452B');
  grad.addColorStop(0.28, '#875736');
  grad.addColorStop(0.55, '#643E25');
  grad.addColorStop(0.82, '#8B5B3A');
  grad.addColorStop(1, '#6E452B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  // Organic vertical teak grain fibers + subtle cathedral bands
  for (let i = 0; i < 260; i++) {
    const x = rand() * w;
    const width = 0.8 + rand() * 3.4;
    const waveAmp = 2 + rand() * 8;
    const waveFreq = 0.006 + rand() * 0.015;
    const phase = rand() * Math.PI * 2;
    const dark = rand() > 0.42;

    ctx.strokeStyle = dark
      ? `rgba(26, 14, 8, ${0.12 + rand() * 0.24})`
      : `rgba(136, 94, 58, ${0.09 + rand() * 0.16})`;
    ctx.lineWidth = width;
    ctx.beginPath();

    bctx.strokeStyle = dark
      ? `rgba(45, 45, 45, ${0.18 + rand() * 0.22})`
      : `rgba(195, 195, 195, ${0.14 + rand() * 0.16})`;
    bctx.lineWidth = width;
    bctx.beginPath();

    for (let y = 0; y <= h; y += 12) {
      const px = x + Math.sin(y * waveFreq + phase) * waveAmp;
      if (y === 0) {
        ctx.moveTo(px, y);
        bctx.moveTo(px, y);
      } else {
        ctx.lineTo(px, y);
        bctx.lineTo(px, y);
      }
    }
    ctx.stroke();
    bctx.stroke();
  }

  // Fine pore ticks for authentic carved wood sheen
  for (let i = 0; i < 900; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const len = 4 + rand() * 14;
    ctx.fillStyle = `rgba(22, 12, 7, ${0.15 + rand() * 0.18})`;
    ctx.fillRect(px, py, 1, len);
    bctx.fillStyle = `rgba(38, 38, 38, ${0.22 + rand() * 0.18})`;
    bctx.fillRect(px, py, 1.2, len);
  }

  return {
    map: configureTexture(cColor, 1, 1, true),
    bump: configureTexture(cBump, 1, 1, false),
  };
}

/** Procedural Javanese sulur & kawung carved relief heightmap for door panels & friezes */
function createCarvingBumpTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size, size);

  ctx.fillStyle = '#3c3c3c';
  ctx.fillRect(0, 0, size, size);

  // Outer carved bevel border
  ctx.strokeStyle = '#d4d4d4';
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, size - 40, size - 40);

  ctx.strokeStyle = '#969696';
  ctx.lineWidth = 5;
  ctx.strokeRect(42, 42, size - 84, size - 84);

  const cx = size / 2;
  const cy = size / 2;

  // Central Javanese gunungan/lotus medallion scrollwork
  ctx.save();
  ctx.translate(cx, cy);

  // Layered diamond-lotus petals
  for (let layer = 0; layer < 2; layer++) {
    const count = layer === 0 ? 8 : 16;
    const rad = layer === 0 ? 115 : 162;
    const petalW = layer === 0 ? 32 : 18;
    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.rotate((i / count) * Math.PI * 2 + (layer === 1 ? Math.PI / 16 : 0));
      const g = ctx.createRadialGradient(0, -rad * 0.45, 4, 0, -rad * 0.5, rad * 0.65);
      g.addColorStop(0, '#f2f2f2');
      g.addColorStop(0.7, '#a8a8a8');
      g.addColorStop(1, '#444444');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.bezierCurveTo(petalW, -rad * 0.35, petalW * 0.9, -rad * 0.78, 0, -rad);
      ctx.bezierCurveTo(-petalW * 0.9, -rad * 0.78, -petalW, -rad * 0.35, 0, -18);
      ctx.fill();
      ctx.restore();
    }
  }

  // Center rosette boss
  const centerGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 44);
  centerGrad.addColorStop(0, '#ffffff');
  centerGrad.addColorStop(0.55, '#c4c4c4');
  centerGrad.addColorStop(1, '#4d4d4d');
  ctx.fillStyle = centerGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();

  // Four corner sulur tendrils
  const corners = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  ctx.strokeStyle = '#cfcfcf';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const [sx, sy] of corners) {
    ctx.save();
    ctx.scale(sx, sy);
    ctx.beginPath();
    ctx.moveTo(192, 192);
    ctx.bezierCurveTo(145, 185, 130, 140, 165, 118);
    ctx.bezierCurveTo(186, 106, 198, 128, 178, 146);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(192, 192);
    ctx.bezierCurveTo(185, 145, 140, 130, 118, 165);
    ctx.bezierCurveTo(106, 186, 128, 198, 146, 178);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  return configureTexture(canvas, 1, 1, false);
}

/** Weathered Javanese andesite stone slabs */
function createStoneTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 512;
  const [cColor, ctx] = makeCanvas(size, size);
  const [cBump, bctx] = makeCanvas(size, size);
  const rand = seededRandom(8831);

  ctx.fillStyle = '#5c554b';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, size, size);

  // Subtle mineral speckles & mossy warmth
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 2.6;
    const tone = Math.floor(66 + rand() * 56);
    const warmShift = Math.floor(rand() * 14);
    ctx.fillStyle = `rgba(${tone + warmShift}, ${tone + 4}, ${tone - 5}, ${0.18 + rand() * 0.25})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bTone = Math.floor(90 + rand() * 85);
    bctx.fillStyle = `rgba(${bTone}, ${bTone}, ${bTone}, 0.25)`;
    bctx.fillRect(x, y, r * 1.4, r * 1.4);
  }

  // Flagstone mortar grooves
  const rows = 4;
  const rowH = size / rows;
  ctx.strokeStyle = 'rgba(28, 24, 20, 0.55)';
  ctx.lineWidth = 4;
  bctx.strokeStyle = '#222222';
  bctx.lineWidth = 6;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(size, y);
    bctx.stroke();

    const cols = 3;
    const offset = (r % 2) * (size / (cols * 2));
    for (let c = 0; c < cols; c++) {
      const x = (c * (size / cols) + offset) % size;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
      bctx.beginPath();
      bctx.moveTo(x, y);
      bctx.lineTo(x, y + rowH);
      bctx.stroke();
    }
  }

  return {
    map: configureTexture(cColor, 2, 2, true),
    bump: configureTexture(cBump, 2, 2, false),
  };
}

/** Traditional Javanese terracotta clay roof tiles (genteng kodok) */
function createRoofTileTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 512;
  const [cColor, ctx] = makeCanvas(size, size);
  const [cBump, bctx] = makeCanvas(size, size);
  const rand = seededRandom(5207);

  ctx.fillStyle = '#5a2f22';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#505050';
  bctx.fillRect(0, 0, size, size);

  const rows = 12;
  const cols = 10;
  const tileH = size / rows;
  const tileW = size / cols;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * tileW + ((r % 2) * tileW) * 0.25;
      const y = r * tileH;
      const shade = (rand() - 0.5) * 26;
      const red = Math.min(130, Math.max(66, Math.round(98 + shade)));
      const green = Math.min(72, Math.max(36, Math.round(52 + shade * 0.6)));
      const blue = Math.min(54, Math.max(24, Math.round(37 + shade * 0.45)));

      const tileGrad = ctx.createLinearGradient(x, y, x, y + tileH);
      tileGrad.addColorStop(0, `rgb(${red - 18}, ${green - 10}, ${blue - 8})`);
      tileGrad.addColorStop(0.55, `rgb(${red + 10}, ${green + 6}, ${blue + 4})`);
      tileGrad.addColorStop(1, `rgb(${red - 24}, ${green - 14}, ${blue - 10})`);
      ctx.fillStyle = tileGrad;
      ctx.fillRect(x, y, tileW - 2, tileH - 2);

      // Raised center rib of Javanese clay tile
      ctx.fillStyle = `rgba(148, 86, 58, 0.24)`;
      ctx.fillRect(x + tileW * 0.38, y + 3, tileW * 0.22, tileH - 6);

      const bGrad = bctx.createLinearGradient(x, y, x, y + tileH);
      bGrad.addColorStop(0, '#363636');
      bGrad.addColorStop(0.5, '#d6d6d6');
      bGrad.addColorStop(1, '#262626');
      bctx.fillStyle = bGrad;
      bctx.fillRect(x + 1, y + 1, tileW - 2, tileH - 2);
    }
  }

  return {
    map: configureTexture(cColor, 4, 3, true),
    bump: configureTexture(cBump, 4, 3, false),
  };
}

/** Soft normal map for calm courtyard reflecting pool ripples */
function createWaterNormalTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const dx =
        Math.cos(u * 3 + v * 2) * 0.35 +
        Math.cos(u * 7 - v * 5) * 0.22 +
        Math.sin(u * 11 + v * 4) * 0.12;
      const dy =
        Math.sin(v * 4 - u * 2) * 0.35 +
        Math.cos(v * 6 + u * 5) * 0.22 +
        Math.cos(v * 9 - u * 7) * 0.12;

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((dx * 0.28 + 0.5) * 255);
      data[idx + 1] = Math.round((dy * 0.28 + 0.5) * 255);
      data[idx + 2] = 248;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return configureTexture(canvas, 6, 6, false);
}

export function createProceduralTextures(): ProceduralTextures {
  const teak = createTeakTextures();
  const carvingBump = createCarvingBumpTexture();
  const stone = createStoneTextures();
  const tile = createRoofTileTextures();
  const waterNormal = createWaterNormalTexture();

  const all = [
    teak.map,
    teak.bump,
    carvingBump,
    stone.map,
    stone.bump,
    tile.map,
    tile.bump,
    waterNormal,
  ];

  return {
    teakMap: teak.map,
    teakBump: teak.bump,
    carvingBump,
    stoneMap: stone.map,
    stoneBump: stone.bump,
    tileMap: tile.map,
    tileBump: tile.bump,
    waterNormal,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
