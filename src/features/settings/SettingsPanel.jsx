import { DEFAULT_SETTINGS } from '../../config/defaults';
import s from './SettingsPanel.module.scss';

export function SettingsPanel({ settings, onChange }) {
  return (
    <section className={s.card}>
      <h2 className={s.title}>Настройки</h2>

      <label className={s.row}>
        <span>Акцентный цвет</span>
        <span className={s.color}>
          <input type="color" value={settings.accent} onChange={(e) => onChange({ accent: e.target.value })} />
          <code>{settings.accent.toUpperCase()}</code>
          {settings.accent.toUpperCase() !== DEFAULT_SETTINGS.accent && (
            <button type="button" className={s.link} onClick={() => onChange({ accent: DEFAULT_SETTINGS.accent })}>
              сбросить
            </button>
          )}
        </span>
      </label>

      <label className={s.row}>
        <span>Градиент под текстом: {Math.round(settings.overlay * 100)}%</span>
        <input
          type="range"
          min="0"
          max="0.9"
          step="0.05"
          value={settings.overlay}
          onChange={(e) => onChange({ overlay: Number(e.target.value) })}
        />
      </label>

      <label className={s.row}>
        <span>Отступ между абзацами: {Math.round(settings.paraGap * 100)}% от размера шрифта</span>
        <input
          type="range"
          min="0"
          max="1.5"
          step="0.05"
          value={settings.paraGap}
          onChange={(e) => onChange({ paraGap: Number(e.target.value) })}
        />
      </label>

      <label className={s.row}>
        <span>Максимальный размер шрифта обложки: {settings.coverFontSize} px</span>
        <input
          type="range"
          min="20"
          max="150"
          step="1"
          value={settings.coverFontSize}
          onChange={(e) => onChange({ coverFontSize: Number(e.target.value) })}
        />
      </label>

      <label className={s.row}>
        <span>Положение обложки по горизонтали: {settings.coverPositionX} px</span>
        <input
          type="range"
          min="-80"
          max="80"
          step="1"
          value={settings.coverPositionX}
          onChange={(e) => onChange({ coverPositionX: Number(e.target.value) })}
        />
      </label>

      <label className={s.row}>
        <span>Положение обложки по вертикали: {settings.coverPositionY} px</span>
        <input
          type="range"
          min="-350"
          max="100"
          step="1"
          value={settings.coverPositionY}
          onChange={(e) => onChange({ coverPositionY: Number(e.target.value) })}
        />
      </label>

      <div className={s.row}>
        <span>Фон слайда без фото</span>
        <div className={s.segmented}>
          {[
            ['black', 'Чёрный'],
            ['white', 'Белый'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={settings.emptyBg === value ? s.active : ''}
              onClick={() => onChange({ emptyBg: value })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <label className={s.check}>
        <input
          type="checkbox"
          checked={settings.uniformSize}
          onChange={(e) => onChange({ uniformSize: e.target.checked })}
        />
        Единый размер текста (кроме обложки) — по самому мелкому слайду
      </label>

      <label className={s.check}>
        <input
          type="checkbox"
          checked={settings.showNumbers}
          onChange={(e) => onChange({ showNumbers: e.target.checked })}
        />
        Номер слайда «3/14» в углу
      </label>

      <label className={s.check}>
        <input type="checkbox" checked={settings.showNick} onChange={(e) => onChange({ showNick: e.target.checked })} />
        Ник на слайдах
      </label>

      <input
        className={s.input}
        type="text"
        placeholder="@ник"
        value={settings.nick}
        onChange={(e) => onChange({ nick: e.target.value })}
      />
    </section>
  );
}
