import { useMissingFonts } from './FontsContext';
import s from './FontWarning.module.scss';

export function FontWarning() {
  const missing = useMissingFonts();
  if (!missing.length) return null;

  return (
    <div className={s.warning} role="alert">
      <strong>Шрифты не подключены — слайды сейчас рисуются системным шрифтом, и в PNG попадёт он же.</strong>
      <ul>
        {missing.map((f) => (
          <li key={f.family}>
            {f.label}: {f.problem}
          </li>
        ))}
      </ul>
      <p>
        Положи файлы в папку <code>src/fonts</code> (или поправь пути в <code>src/config/fonts.js</code>) и
        обнови страницу.
      </p>
    </div>
  );
}
