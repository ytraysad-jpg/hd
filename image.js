export const DEFAULTS = { terang: 100, kontras: 100, saturasi: 100, hangat: 0 };

export const PRESETS = {
  Normal: {},
  Cerah: { terang: 110, saturasi: 130 },
  Sinema: { kontras: 120, saturasi: 80, hangat: -15 },
  Senja: { hangat: 28, saturasi: 115 },
  'Hitam putih': { saturasi: 0, kontras: 115 },
};

export function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function fileToCanvas(file, maxSide = 2000) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const canvas = makeCanvas(Math.round(img.width * scale), Math.round(img.height * scale));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function rotate(src) {
  const canvas = makeCanvas(src.height, src.width);
  const ctx = canvas.getContext('2d');
  ctx.translate(src.height, 0);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(src, 0, 0);
  return canvas;
}

export function flip(src) {
  const canvas = makeCanvas(src.width, src.height);
  const ctx = canvas.getContext('2d');
  ctx.translate(src.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(src, 0, 0);
  return canvas;
}

export function cropSquare(src) {
  const n = Math.min(src.width, src.height);
  const canvas = makeCanvas(n, n);
  canvas.getContext('2d').drawImage(src, (src.width - n) / 2, (src.height - n) / 2, n, n, 0, 0, n, n);
  return canvas;
}

function grade(ctx, width, height, values) {
  if (Object.keys(DEFAULTS).every((k) => values[k] === DEFAULTS[k])) return;
  const image = ctx.getImageData(0, 0, width, height);
  const d = image.data;
  const b = values.terang / 100;
  const c = values.kontras / 100;
  const s = values.saturasi / 100;
  const t = values.hangat;
  for (let i = 0; i < d.length; i += 4) {
    const r = (d[i] * b - 128) * c + 128;
    const g = (d[i + 1] * b - 128) * c + 128;
    const bl = (d[i + 2] * b - 128) * c + 128;
    const lum = 0.299 * r + 0.587 * g + 0.114 * bl;
    d[i] = lum + (r - lum) * s + t;
    d[i + 1] = lum + (g - lum) * s;
    d[i + 2] = lum + (bl - lum) * s - t;
  }
  ctx.putImageData(image, 0, 0);
}

export function render(target, base, values, text) {
  target.width = base.width;
  target.height = base.height;
  const ctx = target.getContext('2d');
  ctx.drawImage(base, 0, 0);
  grade(ctx, target.width, target.height, values);
  if (!text) return;
  const size = target.width / 10;
  ctx.font = `bold ${size}px system-ui`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size / 7;
  ctx.strokeStyle = '#000';
  ctx.fillStyle = '#fff';
  const x = target.width / 2;
  const y = target.height - size * 0.6;
  ctx.strokeText(text, x, y, target.width * 0.92);
  ctx.fillText(text, x, y, target.width * 0.92);
}
