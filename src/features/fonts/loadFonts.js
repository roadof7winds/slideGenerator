import { FONTS } from '../../config/fonts';

const MIME = { woff2: 'font/woff2', woff: 'font/woff', otf: 'font/otf', ttf: 'font/ttf' };

// Все файлы шрифтов из src/fonts: { 'Marck_Script/MarckScript-Regular.ttf': url }
const FONT_URLS = Object.fromEntries(
  Object.entries(
    import.meta.glob('../../fonts/**/*.{ttf,otf,woff,woff2}', { query: '?url', import: 'default', eager: true }),
  ).map(([path, url]) => [path.replace('../../fonts/', ''), url]),
);

async function fetchFontFile(file) {
  const url = FONT_URLS[file];
  if (!url) return null;
  try {
    const res = await fetch(url);
    return res.ok ? { name: file, buffer: await res.arrayBuffer() } : null;
  } catch {
    return null;
  }
}

function toDataUrl(buffer, mime) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(new Blob([buffer], { type: mime }));
  });
}

async function loadFont({ family, label, file }) {
  const found = await fetchFontFile(file);
  if (!found) {
    return { family, label, ok: false, problem: `не найден файл src/fonts/${file}` };
  }

  try {
    await new FontFace(family, found.buffer).load();
  } catch {
    return { family, label, ok: false, problem: `файл ${found.name} не читается как шрифт` };
  }

  const ext = found.name.split('.').pop().toLowerCase();
  const dataUrl = await toDataUrl(found.buffer, MIME[ext] ?? 'font/ttf');
  // Шрифт встраиваем как data:URL — тот же CSS потом уходит в html-to-image
  const css = `@font-face { font-family: '${family}'; src: url(${dataUrl}); font-display: block; }`;
  return { family, label, ok: true, file: found.name, css };
}

export async function loadFonts() {
  const results = await Promise.all(Object.values(FONTS).map(loadFont));
  const css = results.filter((f) => f.ok).map((f) => f.css).join('\n');

  let style = document.getElementById('sg-fonts');
  if (!style) {
    style = document.createElement('style');
    style.id = 'sg-fonts';
    document.head.append(style);
  }
  style.textContent = css;

  await waitForFonts();
  return { fonts: results, css };
}

export async function waitForFonts() {
  await Promise.all(Object.values(FONTS).map(({ family }) => document.fonts.load(`40px '${family}'`)));
  await document.fonts.ready;
}
