import { loadImage, makeCanvas } from './image.js';

let upscaler;

// Model AI baru diunduh saat tombol HD pertama kali ditekan.
async function getUpscaler() {
  if (!upscaler) {
    const [{ default: Upscaler }, { default: model }] = await Promise.all([
      import('upscaler'),
      import('@upscalerjs/esrgan-slim/2x'),
    ]);
    upscaler = new Upscaler({ model });
  }
  return upscaler;
}

export async function upscale(source, onProgress) {
  const ai = await getUpscaler();
  // patchSize memecah foto jadi potongan kecil agar HP tidak kehabisan memori
  const result = await ai.upscale(source, {
    patchSize: 64,
    padding: 4,
    progress: (p) => onProgress(Math.round(p * 100)),
  });
  const img = await loadImage(result);
  const canvas = makeCanvas(img.width, img.height);
  canvas.getContext('2d').drawImage(img, 0, 0);
  return canvas;
}
