import { toBlob } from 'html-to-image';
import JSZip from 'jszip';
import { SLIDE_H, SLIDE_W } from '../../config/slide';
import { downloadBlob } from '../../shared/download';
import { waitForFonts } from '../fonts/loadFonts';

export const slideFileName = (index) => `${String(index + 1).padStart(2, '0')}.png`;

async function waitForImages(node) {
  await Promise.all([...node.querySelectorAll('img')].map((img) => img.decode().catch(() => {})));
}

export async function renderSlide(node, fontCss) {
  // Без этого в PNG может попасть системный шрифт
  await waitForFonts();
  await waitForImages(node);

  return toBlob(node, {
    width: SLIDE_W,
    height: SLIDE_H,
    canvasWidth: SLIDE_W,
    canvasHeight: SLIDE_H,
    pixelRatio: 1,
    // превью уменьшено через transform у родителя, сам узел — в натуральную величину
    fontEmbedCSS: fontCss,
  });
}

export async function downloadSlide(node, index, fontCss) {
  downloadBlob(await renderSlide(node, fontCss), slideFileName(index));
}

export async function downloadZip(nodes, fontCss, onProgress) {
  const zip = new JSZip();
  for (let i = 0; i < nodes.length; i += 1) {
    onProgress?.(i, nodes.length);
    zip.file(slideFileName(i), await renderSlide(nodes[i], fontCss));
  }
  onProgress?.(nodes.length, nodes.length);
  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, 'carousel.zip');
}
