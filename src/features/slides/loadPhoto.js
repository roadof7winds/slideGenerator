const MAX_SIDE = 2400; // для экспорта 1080×1350 с зумом 150% этого хватает с запасом
const SAMPLE_SIDE = 320; // маленькая копия для замера яркости

function drawScaled(bitmap, maxSide) {
  const k = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export async function loadPhoto(file) {
  const bitmap = await createImageBitmap(file);
  const full = drawScaled(bitmap, MAX_SIDE);
  const sample = drawScaled(bitmap, SAMPLE_SIDE);
  bitmap.close();

  const blob = await new Promise((resolve) => full.toBlob(resolve, 'image/jpeg', 0.93));
  return { url: URL.createObjectURL(blob), width: full.width, height: full.height, sample };
}

export function releasePhoto(photo) {
  if (photo) URL.revokeObjectURL(photo.url);
}
