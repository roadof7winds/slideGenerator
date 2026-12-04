import { useLayoutEffect, useRef, useState } from 'react';

// Подбирает максимальный размер шрифта, при котором текст влезает в зону.
// cap — верхний предел (единый размер для всей карусели),
// gap — отступ между абзацами в долях размера шрифта.
export function useFitText({ min, max }, contentKey, cap, gap) {
  const zoneRef = useRef(null);
  const contentRef = useRef(null);
  const [fit, setFit] = useState({ fontSize: min, natural: null, box: null });

  useLayoutEffect(() => {
    const zone = zoneRef.current;
    const content = contentRef.current;
    if (!zone || !content) return;

    const shrinkLines = [...content.querySelectorAll('[data-shrink]')];

    const fits = (size) => {
      zone.style.fontSize = `${size}px`;
      zone.style.setProperty('--para-gap', `${size * gap}px`);
      // Строка из одного длинного акцентного слова ужимается сама, а не тянет вниз весь текст
      for (const line of shrinkLines) {
        line.style.fontSize = '';
        if (line.scrollWidth > line.clientWidth) {
          line.style.fontSize = `${(line.clientWidth / line.scrollWidth) * 0.98}em`;
        }
      }
      return content.offsetHeight <= zone.clientHeight && content.scrollWidth <= zone.clientWidth;
    };

    let lo = min;
    let hi = max;
    let natural = min;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (fits(mid)) {
        natural = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }

    const fontSize = cap ? Math.min(natural, cap) : natural;
    fits(fontSize);
    const box = { top: zone.offsetTop + content.offsetTop, height: content.offsetHeight };
    setFit((prev) =>
      prev.fontSize === fontSize &&
      prev.natural === natural &&
      prev.box?.top === box.top &&
      prev.box?.height === box.height
        ? prev
        : { fontSize, natural, box },
    );
  }, [min, max, contentKey, cap, gap]);

  return { zoneRef, contentRef, ...fit };
}
