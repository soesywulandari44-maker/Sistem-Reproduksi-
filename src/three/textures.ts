import * as THREE from 'three';

export function createBioGridTexture(
  baseHex: string,
  lineHex: string,
  maxAnisotropy: number,
  repeat = 16
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle organic lab micro-dots
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let i = 0; i < 400; i++) {
    const x = (i * 73) % 512;
    const y = (i * 139) % 512;
    ctx.fillRect(x, y, 2, 2);
  }

  // Major & minor grid lines
  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1;
  for (let step = 128; step < 512; step += 128) {
    ctx.beginPath();
    ctx.moveTo(step, 0);
    ctx.lineTo(step, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, step);
    ctx.lineTo(512, step);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.55)');
  grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.22)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLabelSprite(
  text: string,
  accentColor = '#38BDF8',
  subtext?: string
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = subtext ? 128 : 96;
  const ctx = canvas.getContext('2d')!;

  const w = canvas.width;
  const h = canvas.height;
  const r = 20;

  ctx.clearRect(0, 0, w, h);

  // Dark scientific slate plate
  ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
  ctx.beginPath();
  ctx.roundRect(8, 8, w - 16, h - 16, r);
  ctx.fill();

  // Thin crisp border
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 8, w - 16, h - 16, r);
  ctx.stroke();

  // Accent indicator bar (small square mark, not pulsing)
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.roundRect(28, h / 2 - 10, 10, 20, 4);
  ctx.fill();

  // Primary text
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 54, subtext ? h * 0.38 : h * 0.5, w - 80);

  if (subtext) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(subtext, 54, h * 0.68, w - 80);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  const aspect = w / h;
  sprite.scale.set(aspect * 0.72, 0.72, 1);
  sprite.renderOrder = 6;
  return sprite;
}
