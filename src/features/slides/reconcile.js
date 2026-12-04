let counter = 0;

export function createMeta() {
  counter += 1;
  return { id: `s${Date.now().toString(36)}${counter}`, photo: null, posX: 50, posY: 50, zoom: 100, tone: 'auto' };
}

// Когда текст поменялся, переносим фото и настройки на новые блоки:
// сначала по точному совпадению текста, потом по позиции (блок отредактировали на месте)
export function reconcileMetas(oldBlocks, oldMetas, newBlocks) {
  const used = new Set();
  const result = newBlocks.map((block) => {
    const j = oldBlocks.findIndex((old, k) => !used.has(k) && old === block);
    if (j === -1) return null;
    used.add(j);
    return oldMetas[j];
  });

  return result.map((meta, i) => {
    if (meta) return meta;
    if (i < oldBlocks.length && !used.has(i) && !newBlocks.includes(oldBlocks[i])) {
      used.add(i);
      return oldMetas[i];
    }
    return createMeta();
  });
}
