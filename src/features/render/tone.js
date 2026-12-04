import { LIGHT_THRESHOLD, SLIDE_H, SLIDE_W } from '../../config/slide';

const PROBE = 24;
let probe;

function probeContext() {
  if (!probe) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = PROBE;
    probe = canvas.getContext('2d', { willReadFrequently: true });
  }
  return probe;
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// Переводит точку слайда в координаты фото с учётом cover, сдвига и зума
function slideToPhoto(photo, frame) {
  const px = frame.posX / 100;
  const py = frame.posY / 100;
  const zoom = frame.zoom / 100;
  const scale = Math.max(SLIDE_W / photo.width, SLIDE_H / photo.height);
  const offX = (SLIDE_W - photo.width * scale) * px;
  const offY = (SLIDE_H - photo.height * scale) * py;
  const originX = px * SLIDE_W;
  const originY = py * SLIDE_H;
  return (x, y) => [
    (originX + (x - originX) / zoom - offX) / scale,
    (originY + (y - originY) / zoom - offY) / scale,
  ];
}

// Средняя яркость (0..1) фото в прямоугольнике слайда {x, y, w, h}
export function photoLuma(photo, frame, rect) {
  const map = slideToPhoto(photo, frame);
  const k = photo.sample.width / photo.width;
  const [x0, y0] = map(rect.x, rect.y).map((v) => v * k);
  const [x1, y1] = map(rect.x + rect.w, rect.y + rect.h).map((v) => v * k);
  const { width: sw, height: sh } = photo.sample;
  const sx = clamp(x0, 0, sw - 1);
  const sy = clamp(y0, 0, sh - 1);
  const ex = clamp(x1, sx + 1, sw);
  const ey = clamp(y1, sy + 1, sh);

  const ctx = probeContext();
  ctx.clearRect(0, 0, PROBE, PROBE);
  ctx.drawImage(photo.sample, sx, sy, ex - sx, ey - sy, 0, 0, PROBE, PROBE);
  const data = ctx.getImageData(0, 0, PROBE, PROBE).data;

  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  return sum / (data.length / 4) / 255;
}

// 'white' | 'black' — цвет текста поверх участка слайда
export function textColorFor(slideMeta, rect, emptyBg) {
  if (!slideMeta.photo) return emptyBg === 'white' ? 'black' : 'white';
  return photoLuma(slideMeta.photo, slideMeta, rect) > LIGHT_THRESHOLD ? 'black' : 'white';
}
