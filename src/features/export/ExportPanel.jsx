import { useCallback, useRef, useState } from 'react';
import { ScaledSlide } from '../../shared/ScaledSlide';
import { useFonts, useMissingFonts } from '../fonts/FontsContext';
import { Slide } from '../render/Slide';
import { downloadSlide, downloadZip } from './exportPng';
import { SlideModal } from './SlideModal';
import s from './Export.module.scss';

export function ExportPanel({ slides, settings }) {
  const { css, status } = useFonts();
  const missingFonts = useMissingFonts();
  const nodes = useRef(new Map());
  const [openIndex, setOpenIndex] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const busy = progress !== null || status !== 'ready';

  const run = async (job) => {
    setError('');
    setProgress('…');
    try {
      await job();
    } catch (e) {
      console.error(e);
      setError(`Не получилось выгрузить: ${e.message ?? e}`);
    } finally {
      setProgress(null);
    }
  };

  const nodeAt = (i) => nodes.current.get(slides[i].id);

  const downloadAll = () =>
    run(() =>
      downloadZip(
        slides.map((_, i) => nodeAt(i)),
        css,
        (done, total) => setProgress(`${done}/${total}`),
      ),
    );

  const downloadOne = (i) => run(() => downloadSlide(nodeAt(i), i, css));
  const closeModal = useCallback(() => setOpenIndex(null), []);

  return (
    <section className={s.card}>
      <div className={s.head}>
        <h2 className={s.title}>Готовые слайды</h2>
        <button type="button" className={s.primary} disabled={busy || !slides.length} onClick={downloadAll}>
          {progress ? `Собираю ${progress}` : 'Скачать всё (ZIP)'}
        </button>
      </div>

      {missingFonts.length > 0 && <p className={s.error}>Шрифты не найдены — в PNG будет системный шрифт.</p>}
      {error && <p className={s.error}>{error}</p>}

      <div className={s.grid}>
        {slides.map((slide, i) => (
          <figure key={slide.id} className={s.item}>
            <button type="button" className={s.preview} onClick={() => setOpenIndex(i)} title="Открыть крупно">
              <ScaledSlide>
                <Slide
                  ref={(node) => (node ? nodes.current.set(slide.id, node) : nodes.current.delete(slide.id))}
                  block={slide.block}
                  meta={slide.meta}
                  index={i}
                  total={slides.length}
                  settings={settings}
                />
              </ScaledSlide>
            </button>
            <figcaption>
              <span>{String(i + 1).padStart(2, '0')}.png</span>
              <button type="button" className={s.small} disabled={busy} onClick={() => downloadOne(i)}>
                Скачать
              </button>
            </figcaption>
          </figure>
        ))}
      </div>

      {openIndex !== null && (
        <SlideModal
          slides={slides}
          index={openIndex}
          settings={settings}
          busy={busy}
          onNavigate={setOpenIndex}
          onClose={closeModal}
          onDownload={downloadOne}
        />
      )}
    </section>
  );
}
