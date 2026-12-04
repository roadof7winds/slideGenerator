import { useState } from 'react';
import { loadPhoto, releasePhoto } from './loadPhoto';
import { SlideCard } from './SlideCard';
import s from './SlideList.module.scss';

const hasFiles = (e) => [...e.dataTransfer.types].includes('Files');

export function SlideList({ slides, settings, onMove, onRemove, onMeta }) {
  const [dragFrom, setDragFrom] = useState(null);
  const [overIndex, setOverIndex] = useState(null);

  const setPhoto = async (slide, file) => {
    if (file && !file.type.startsWith('image/')) return;
    const photo = file ? await loadPhoto(file) : null;
    releasePhoto(slide.meta.photo);
    onMeta(slide.id, { photo });
  };

  const dndFor = (slide, index) => ({
    isOver: overIndex === index,
    isDragging: dragFrom === index,
    onDragStart: (e) => {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(index));
      e.dataTransfer.setDragImage(e.currentTarget.parentElement, 20, 20);
      setDragFrom(index);
    },
    onDragEnd: () => {
      setDragFrom(null);
      setOverIndex(null);
    },
    onDragOver: (e) => {
      if (dragFrom === null && !hasFiles(e)) return;
      e.preventDefault();
      setOverIndex(index);
    },
    onDragLeave: () => setOverIndex((cur) => (cur === index ? null : cur)),
    onDrop: (e) => {
      e.preventDefault();
      setOverIndex(null);
      if (hasFiles(e)) {
        setPhoto(slide, e.dataTransfer.files[0]);
      } else if (dragFrom !== null && dragFrom !== index) {
        onMove(dragFrom, index);
      }
      setDragFrom(null);
    },
  });

  return (
    <section className={s.section}>
      <h2 className={s.title}>Слайды ({slides.length})</h2>
      {slides.length === 0 && <p className={s.empty}>Вставь текст выше — слайды появятся здесь.</p>}
      <ol className={s.list}>
        {slides.map((slide, i) => (
          <SlideCard
            key={slide.id}
            slide={slide}
            index={i}
            total={slides.length}
            settings={settings}
            dnd={dndFor(slide, i)}
            onMeta={(patch) => onMeta(slide.id, patch)}
            onFile={(file) => setPhoto(slide, file)}
            onRemove={() => {
              releasePhoto(slide.meta.photo);
              onRemove(i);
            }}
          />
        ))}
      </ol>
    </section>
  );
}
