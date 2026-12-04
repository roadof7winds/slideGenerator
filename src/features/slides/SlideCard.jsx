import { SLIDE_TYPES } from '../../config/slide';
import { cn } from '../../shared/cn';
import { ScaledSlide } from '../../shared/ScaledSlide';
import { Slide } from '../render/Slide';
import { PhotoControls } from './PhotoControls';
import { ToneSwitch } from './ToneSwitch';
import s from './SlideList.module.scss';

export function SlideCard({ slide, index, total, settings, dnd, onMeta, onFile, onRemove }) {
  const { block, meta } = slide;

  return (
    <li
      className={cn(s.card, dnd.isOver && s.over, dnd.isDragging && s.dragging)}
      onDragOver={dnd.onDragOver}
      onDragLeave={dnd.onDragLeave}
      onDrop={dnd.onDrop}
    >
      <div className={s.handle} draggable onDragStart={dnd.onDragStart} onDragEnd={dnd.onDragEnd} title="Перетащи, чтобы поменять порядок">
        ⠿
      </div>

      <div className={s.thumb}>
        <ScaledSlide>
          <Slide block={block} meta={meta} index={index} total={total} settings={settings} />
        </ScaledSlide>
      </div>

      <div className={s.body}>
        <div className={s.head}>
          <span className={s.num}>{String(index + 1).padStart(2, '0')}</span>
          <span className={s.type}>{SLIDE_TYPES[block.type]}</span>
          <button type="button" className={s.remove} onClick={onRemove} title="Удалить слайд (и его текст)">
            Удалить
          </button>
        </div>
        <PhotoControls meta={meta} onMeta={onMeta} onFile={onFile} />
        <ToneSwitch value={meta.tone} onChange={(tone) => onMeta({ tone })} />
      </div>
    </li>
  );
}
