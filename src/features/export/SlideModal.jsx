import { useEffect } from 'react';
import { ScaledSlide } from '../../shared/ScaledSlide';
import { Slide } from '../render/Slide';
import s from './Export.module.scss';

export function SlideModal({ slides, index, settings, busy, onNavigate, onClose, onDownload }) {
  const slide = slides[index];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && index > 0) onNavigate(index - 1);
      if (e.key === 'ArrowRight' && index < slides.length - 1) onNavigate(index + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, slides.length, onClose, onNavigate]);

  if (!slide) return null;

  return (
    <div className={s.backdrop} onClick={onClose}>
      <div className={s.modal} onClick={(e) => e.stopPropagation()}>
        <ScaledSlide className={s.modalSlide}>
          <Slide block={slide.block} meta={slide.meta} index={index} total={slides.length} settings={settings} />
        </ScaledSlide>
        <div className={s.modalBar}>
          <button type="button" className={s.button} disabled={index === 0} onClick={() => onNavigate(index - 1)}>
            ←
          </button>
          <span>
            {index + 1} / {slides.length}
          </span>
          <button
            type="button"
            className={s.button}
            disabled={index === slides.length - 1}
            onClick={() => onNavigate(index + 1)}
          >
            →
          </button>
          <button type="button" className={s.primary} disabled={busy} onClick={() => onDownload(index)}>
            Скачать PNG
          </button>
          <button type="button" className={s.button} onClick={onClose}>
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
