import * as THREE from 'three';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function toColorTexture(canvas: HTMLCanvasElement, repeat = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function toDataTexture(canvas: HTMLCanvasElement, repeat = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  if (repeat > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
  }
  tex.needsUpdate = true;
  return tex;
}

/** 乌木绒垫纹理（地面与圆桌托盘） */
export function createVelvetTexture(baseHex = '#1d1813', edgeHex = '#100d0a'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(101);

  const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 360);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(0.75, '#17130f');
  grad.addColorStop(1, edgeHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // 细腻织绒噪点
  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const alpha = rand() * 0.05;
    ctx.fillStyle = rand() > 0.5 ? `rgba(218, 194, 152, ${alpha})` : `rgba(8, 6, 4, ${alpha * 1.6})`;
    ctx.fillRect(x, y, 1 + rand() * 1.8, 1 + rand() * 0.8);
  }

  return toColorTexture(canvas);
}

/** 程序化石材贴图与凹凸贴图 */
export function createStoneTextures(baseHex = '#3a342d', seed = 202): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const [cMap, ctx] = makeCanvas(256, 256);
  const [cBump, bCtx] = makeCanvas(256, 256);
  const rand = mulberry32(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  // 斑驳矿物颗粒
  for (let i = 0; i < 3200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 0.6 + rand() * 2.4;
    const bright = rand() > 0.48;
    const a = 0.03 + rand() * 0.07;
    ctx.fillStyle = bright ? `rgba(235, 220, 190, ${a})` : `rgba(12, 10, 8, ${a * 1.5})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bv = Math.floor(105 + rand() * 48);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, r, r);
  }

  // 微妙石纹脉络
  ctx.strokeStyle = 'rgba(220, 200, 160, 0.08)';
  bCtx.strokeStyle = 'rgba(60, 60, 60, 0.35)';
  for (let i = 0; i < 9; i++) {
    ctx.lineWidth = 0.6 + rand() * 1.1;
    bCtx.lineWidth = ctx.lineWidth;
    ctx.beginPath();
    bCtx.beginPath();
    let x = rand() * 256;
    let y = rand() * 256;
    ctx.moveTo(x, y);
    bCtx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rand() - 0.5) * 65;
      y += (rand() - 0.5) * 65;
      ctx.lineTo(x, y);
      bCtx.lineTo(x, y);
    }
    ctx.stroke();
    bCtx.stroke();
  }

  return { map: toColorTexture(cMap), bumpMap: toDataTexture(cBump) };
}

/** 古铜拉丝纹理 */
export function createBronzeTextures(baseHex = '#9c7844', seed = 303): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const [cMap, ctx] = makeCanvas(256, 256);
  const [cBump, bCtx] = makeCanvas(256, 256);
  const rand = mulberry32(seed);

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(0.5, '#b8925a');
  grad.addColorStop(1, '#6f522b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  // 拉丝横纹
  for (let i = 0; i < 480; i++) {
    const y = rand() * 256;
    const alpha = 0.03 + rand() * 0.06;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255, 240, 200, ${alpha})` : `rgba(28, 18, 6, ${alpha})`;
    ctx.fillRect(0, y, 256, 1);
    const bv = Math.floor(110 + rand() * 36);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, 256, 1);
  }

  return { map: toColorTexture(cMap), bumpMap: toDataTexture(cBump) };
}

/** 发光裂纹透明贴图（月破、绝地、死柱） */
export function createCrackTexture(color = '#e0533c', seed = 404, alphaScale = 1): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const rand = mulberry32(seed);
  ctx.clearRect(0, 0, 512, 512);

  const drawBranch = (x: number, y: number, angle: number, len: number, width: number, depth: number) => {
    if (depth <= 0 || len < 14) return;
    const nx = x + Math.cos(angle) * len;
    const ny = y + Math.sin(angle) * len;

    // 外晕
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.35 * alphaScale;
    ctx.lineWidth = width * 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(nx, ny);
    ctx.stroke();

    // 亮芯
    ctx.globalAlpha = 0.92 * alphaScale;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(nx, ny);
    ctx.stroke();
    ctx.restore();

    const branches = depth > 2 ? 2 : 1;
    for (let i = 0; i < branches; i++) {
      const jitter = (rand() - 0.5) * 1.15;
      drawBranch(nx, ny, angle + jitter, len * (0.58 + rand() * 0.25), width * 0.72, depth - 1);
    }
  };

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + (rand() - 0.5) * 0.4;
    drawBranch(256, 256, a, 70 + rand() * 48, 5.2, 4);
  }

  return toColorTexture(canvas);
}

/** 柔和径向烟雾/光晕精灵贴图 */
export function createSoftParticleTexture(innerColor = 'rgba(200, 224, 214, 0.95)', outerColor = 'rgba(110, 150, 138, 0)'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.45, innerColor.replace(/[\d.]+\)$/, '0.36)'));
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return toColorTexture(canvas);
}

/** 铜牌雕刻地支纹理（清晰高对比） */
export function createPlaqueTexture(
  char: string,
  options: {
    bg?: string;
    border?: string;
    textColor?: string;
    subText?: string;
  } = {},
): THREE.CanvasTexture {
  const { bg = '#2b231b', border = '#c59a5b', textColor = '#f4ead7', subText } = options;
  const [canvas, ctx] = makeCanvas(256, 256);

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // 外框与内回纹细框
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 236);
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.65;
  ctx.strokeRect(24, 24, 208, 208);
  ctx.globalAlpha = 1;

  // 四角铆钉
  const dots = [
    [34, 34],
    [222, 34],
    [34, 222],
    [222, 222],
  ];
  ctx.fillStyle = border;
  for (const [dx, dy] of dots) {
    ctx.beginPath();
    ctx.arc(dx, dy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 124px "Songti SC", "STSong", "SimSun", Georgia, serif';
  ctx.fillText(char, 128, subText ? 116 : 132);

  if (subText) {
    ctx.font = 'bold 34px "Songti SC", "STSong", "SimSun", serif';
    ctx.fillStyle = border;
    ctx.fillText(subText, 128, 198);
  }

  return toColorTexture(canvas);
}

/** 爻牌石碑正面高分纹理 */
export function createYaoTabletTexture(
  label: string,
  options: {
    broken?: boolean;
    moving?: boolean;
    yin?: boolean;
    healed?: boolean;
    accent?: string;
    bg?: string;
    ink?: string;
  },
): THREE.CanvasTexture {
  const {
    broken = false,
    moving = false,
    yin = false,
    healed = false,
    accent = '#c59a5b',
    bg = '#2c251e',
    ink = '#f3e9d6',
  } = options;

  const [canvas, ctx] = makeCanvas(256, 384);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 384);

  // 细框与顶孔装饰
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 232, 360);
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.65;
  ctx.strokeRect(24, 24, 208, 336);
  ctx.globalAlpha = 1;

  // 顶部穿孔
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 56, 13, 0, Math.PI * 2);
  ctx.stroke();

  // 中央爻纹
  ctx.strokeStyle = ink;
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  if (yin) {
    ctx.beginPath();
    ctx.moveTo(52, 178);
    ctx.lineTo(106, 178);
    ctx.moveTo(150, 178);
    ctx.lineTo(204, 178);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(52, 178);
    ctx.lineTo(204, 178);
    ctx.stroke();
    if (moving) {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(128, 178, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d4513f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(128, 178, 16, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // 空破裂纹或金线修复
  if (broken || healed) {
    ctx.save();
    ctx.strokeStyle = healed ? '#e2c278' : '#d84a38';
    ctx.lineWidth = healed ? 7 : 6;
    if (healed) ctx.setLineDash([12, 6]);
    ctx.beginPath();
    ctx.moveTo(86, 110);
    ctx.lineTo(136, 156);
    ctx.lineTo(114, 198);
    ctx.lineTo(164, 250);
    ctx.stroke();
    ctx.restore();
  }

  // 牌面名称
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px "Songti SC", "STSong", "SimSun", serif';
  ctx.fillText(label, 128, 294);

  return toColorTexture(canvas);
}

/** 墓库双门门板纹理（木/石质感 + 门钉） */
export function createGateDoorTexture(baseHex: string, rimHex: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 384);
  const rand = mulberry32(baseHex.charCodeAt(1) * 97 + baseHex.charCodeAt(2));

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 384);

  // 竖向木/石纹
  for (let i = 0; i < 200; i++) {
    const x = rand() * 256;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,240,210,${rand() * 0.05})` : `rgba(0,0,0,${rand() * 0.14})`;
    ctx.fillRect(x, 0, 1 + rand() * 3, 384);
  }

  // 门框线
  ctx.strokeStyle = rimHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 368);

  // 古门乳钉阵列
  ctx.fillStyle = '#c59a5b';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 3; c++) {
      const dx = 62 + c * 66;
      const dy = 72 + r * 62;
      ctx.beginPath();
      ctx.arc(dx, dy, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return toColorTexture(canvas);
}

/** 战力石柱竖向刻度纹理 */
export function createPillarTexture(baseHex: string, lineHex: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 512);
  const rand = mulberry32(baseHex.charCodeAt(1) * 53 + 17);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 1800; i++) {
    const x = rand() * 256;
    const y = rand() * 512;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,245,220,${rand() * 0.06})` : `rgba(0,0,0,${rand() * 0.12})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // 横向刻线（古尺感）
  ctx.strokeStyle = lineHex;
  for (let y = 32; y < 512; y += 64) {
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(0, y + 32);
    ctx.lineTo(256, y + 32);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  return toColorTexture(canvas);
}

/** 中央圆桌刻盘顶面纹理（十二等分刻度 + 古铜同心环） */
export function createTableTopTexture(title: string, subTitle: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const cx = 256;
  const cy = 256;

  const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 256);
  grad.addColorStop(0, '#2a221a');
  grad.addColorStop(0.7, '#1d1712');
  grad.addColorStop(1, '#14100c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // 同心古铜环
  ctx.strokeStyle = '#b98f52';
  [240, 224, 178, 134].forEach((r, idx) => {
    ctx.lineWidth = idx === 0 ? 4 : 1.5;
    ctx.globalAlpha = idx === 0 ? 0.85 : 0.45;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // 十二方位刻线
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = '#c59a5b';
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 178, cy + Math.sin(a) * 178);
    ctx.lineTo(cx + Math.cos(a) * 224, cy + Math.sin(a) * 224);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // 中心铭文
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f2e6cf';
  ctx.font = 'bold 46px "Songti SC", "STSong", "SimSun", serif';
  ctx.fillText(title, cx, cy - 18);

  ctx.fillStyle = '#c59a5b';
  ctx.font = '24px "Songti SC", "STSong", "SimSun", serif';
  ctx.fillText(subTitle, cx, cy + 28);

  return toColorTexture(canvas);
}

/** 释放场景内所有材质/几何体/贴图 */
export function disposeSceneResources(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        materials.add(m);
        const rec = m as unknown as Record<string, unknown>;
        for (const key of ['map', 'bumpMap', 'normalMap', 'emissiveMap', 'alphaMap', 'roughnessMap']) {
          const val = rec[key];
          if (val instanceof THREE.Texture) textures.add(val);
        }
      }
    }
  });

  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
  geometries.forEach((g) => g.dispose());
}
