import { useRef } from 'react';
import s from './SlideList.module.scss';

const SLIDERS = [
  ['posX', 'По горизонтали', 0, 100, '%'],
  ['posY', 'По вертикали', 0, 100, '%'],
  ['zoom', 'Масштаб', 100, 150, '%'],
];

export function PhotoControls({ meta, onMeta, onFile }) {
  const inputRef = useRef(null);

  return (
    <div className={s.photo}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          if (e.target.files[0]) onFile(e.target.files[0]);
          e.target.value = '';
        }}
      />
      <div className={s.buttons}>
        <button type="button" className={s.button} onClick={() => inputRef.current.click()}>
          {meta.photo ? 'Заменить фото' : 'Загрузить фото'}
        </button>
        {meta.photo && (
          <button type="button" className={s.button} onClick={() => onFile(null)}>
            Убрать фото
          </button>
        )}
        {!meta.photo && <span className={s.dropHint}>или перетащи файл на карточку</span>}
      </div>

      {meta.photo &&
        SLIDERS.map(([key, label, min, max, unit]) => (
          <label key={key} className={s.slider}>
            <span>
              {label}: {meta[key]}
              {unit}
            </span>
            <input
              type="range"
              min={min}
              max={max}
              value={meta[key]}
              onChange={(e) => onMeta({ [key]: Number(e.target.value) })}
            />
          </label>
        ))}
    </div>
  );
}
