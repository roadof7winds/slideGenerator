import s from './TextInput.module.scss';

export function TextInput({ value, onChange }) {
  return (
    <section className={s.card}>
      <h2 className={s.title}>Текст карусели</h2>
      <textarea
        className={s.textarea}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck
        placeholder="Слайды разделяй пустой строкой"
      />
      <p className={s.hint}>
        Пустая строка — новый слайд. Метка в начале блока: <code>#обложка</code>, <code>#тезис</code>,{' '}
        <code>#финал</code> (без метки — тезис). Акцент: <code>*слово*</code>.
      </p>
    </section>
  );
}
