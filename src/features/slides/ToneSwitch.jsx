import s from './SlideList.module.scss';

const OPTIONS = [
  ['auto', 'Авто'],
  ['white', 'Белый'],
  ['black', 'Чёрный'],
];

export function ToneSwitch({ value, onChange }) {
  return (
    <div className={s.tone}>
      <span>Цвет текста</span>
      <div className={s.segmented}>
        {OPTIONS.map(([key, label]) => (
          <button key={key} type="button" className={value === key ? s.active : ''} onClick={() => onChange(key)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
