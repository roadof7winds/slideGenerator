import { SLIDE_H } from '../../config/slide';

// Затемнение под белый текст, осветление под чёрный
const veil = (textColor) => (textColor === 'white' ? '0, 0, 0' : '255, 255, 255');

export function textOverlayStyle(type, textColor, intensity, box) {
  const rgb = veil(textColor);
  const a = intensity;

  if (type === 'finale') {
    const centerY = ((box.top + box.height / 2) / SLIDE_H) * 100;
    const radiusY = Math.min(80, (box.height / SLIDE_H) * 100 + 30);
    return {
      inset: 0,
      background: `radial-gradient(ellipse 90% ${radiusY}% at 50% ${centerY}%, rgba(${rgb}, ${a}) 0%, rgba(${rgb}, ${a * 0.6}) 55%, rgba(${rgb}, 0) 100%)`,
    };
  }

  const top = Math.max(0, box.top - 300);
  const textTop = ((SLIDE_H - box.top) / (SLIDE_H - top)) * 100;
  return {
    top,
    left: 0,
    right: 0,
    bottom: 0,
    background: `linear-gradient(to top, rgba(${rgb}, ${a}) 0%, rgba(${rgb}, ${a * 0.8}) ${textTop}%, rgba(${rgb}, 0) 100%)`,
  };
}

export function metaOverlayStyle(textColor, intensity) {
  const rgb = veil(textColor);
  return {
    top: 0,
    left: 0,
    right: 0,
    height: 260,
    background: `linear-gradient(to bottom, rgba(${rgb}, ${intensity * 0.6}) 0%, rgba(${rgb}, 0) 100%)`,
  };
}
