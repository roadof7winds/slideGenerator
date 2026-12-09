import { useMemo, useRef, useState } from 'react';
import { useLocalStorage } from '../../shared/useLocalStorage';
import { parseTelegramExport, parseTextLabels } from './parseTextArchive';
import s from './TextLibrary.module.scss';

const STATUSES = [
  { value: 'new', label: 'Не разобрано' },
  { value: 'idea', label: 'Можно взять' },
  { value: 'draft', label: 'Дописать' },
  { value: 'working', label: 'В работе' },
  { value: 'finished', label: 'Готово' },
  { value: 'ignore', label: 'Не брать' },
];

const STATUS_LABELS = Object.fromEntries(STATUSES.map(({ value, label }) => [value, label]));
const PAGE_SIZE = 20;
const LIBRARY_STORAGE_KEY = 'sg:text-library';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('ru-RU');
}

function toSlideDraft(text) {
  const paragraphs = text
    .replace(/\r\n?/g, '\n')
    .trim()
    .split(/\n[ \t]*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return paragraphs
    .map((paragraph, index) => {
      const type = paragraphs.length === 1
        ? 'тезис'
        : index === 0
          ? 'обложка'
          : index === paragraphs.length - 1
            ? 'финал'
            : 'тезис';
      return `#${type}\n${paragraph}`;
    })
    .join('\n\n');
}

export function TextLibrary({ onUseText }) {
  const [entries, setEntries] = useLocalStorage(LIBRARY_STORAGE_KEY, []);
  const [labels, setLabels] = useLocalStorage('sg:text-library-labels', {});
  const [filter, setFilter] = useState('idea');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [newText, setNewText] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const archiveInput = useRef(null);
  const labelsInput = useRef(null);

  const handleImport = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setError('');
    setNotice('');
    try {
      const data = JSON.parse(await file.text());
      if (Array.isArray(data?.messages)) {
        const imported = parseTelegramExport(data);
        if (!imported.length) throw new Error('В архиве не нашлось сообщений с текстом.');

        setEntries((current) => {
          const previous = new Map(current.map((entry) => [entry.id, entry]));
          return imported.map((entry) => ({
            ...entry,
            status: previous.get(entry.id)?.status ?? labels[entry.id] ?? 'new',
          }));
        });
        setNotice(`Импортировано ${imported.length} текстовых сообщений из «${file.name}».`);
      } else if (data?.batches) {
        const importedLabels = parseTextLabels(data);
        setLabels(importedLabels);
        setEntries((current) => current.map((entry) => ({
          ...entry,
          status: importedLabels[entry.id] ?? entry.status,
        })));
        const matches = entries.reduce((count, entry) => count + Number(importedLabels[entry.id] !== undefined), 0);
        setNotice(
          `Импортировано ${Object.keys(importedLabels).length} пометок; совпало с загруженными текстами: ${matches}.`,
        );
      } else {
        throw new Error('Формат файла не распознан. Выберите Telegram JSON или JSON с пометками.');
      }
      setPage(0);
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : String(importError));
    } finally {
      input.value = '';
    }
  };

  const updateStatus = (id, status) => {
    setEntries((current) => current.map((entry) => (entry.id === id ? { ...entry, status } : entry)));
    setPage(0);
  };

  const openInGenerator = (entry) => {
    const updated = entries.map((item) => (item.id === entry.id ? { ...item, status: 'working' } : item));
    try {
      // The library unmounts when the tab changes, so persist its status first.
      localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(updated));
    } catch (storageError) {
      setError(`Не удалось сохранить статус «В работе»: ${storageError.message ?? storageError}`);
      return;
    }

    setEntries(updated);
    onUseText(toSlideDraft(entry.text));
  };

  const addManualText = (event) => {
    event.preventDefault();
    const text = newText.trim();
    if (!text) return;

    const id = `manual-${Date.now()}`;
    setEntries((current) => [{
      id,
      date: new Date().toISOString(),
      sender: 'Добавлено вручную',
      senderId: '',
      forwarded: false,
      text,
      status: 'draft',
    }, ...current]);
    setNewText('');
    setFilter('draft');
    setPage(0);
    setNotice('Текст добавлен в список со статусом «Дописать».');
    setError('');
  };

  const counts = useMemo(() => {
    const result = { all: entries.length };
    for (const { value } of STATUSES) result[value] = 0;
    for (const entry of entries) result[entry.status] = (result[entry.status] ?? 0) + 1;
    return result;
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('ru-RU');
    return entries
      .filter((entry) => filter === 'all' || entry.status === filter)
      .filter((entry) => !needle || `${entry.id} ${entry.sender} ${entry.senderId} ${entry.text}`.toLocaleLowerCase('ru-RU').includes(needle))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [entries, filter, query]);

  const pageCount = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const visibleEntries = filteredEntries.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const filters = [{ value: 'all', label: 'Все' }, ...STATUSES];

  return (
    <section className={s.library}>
      <header className={s.heading}>
        <div>
          <h2>Тексты</h2>
          <p>Локальная библиотека: отмечайте, что взять, дописать или отложить.</p>
        </div>
        <span className={s.total}>{entries.length.toLocaleString('ru-RU')} текстов</span>
      </header>

      <section className={s.panel} aria-label="Импорт текстов">
        <div className={s.importActions}>
          <button type="button" onClick={() => archiveInput.current?.click()}>
            Импортировать Telegram JSON
          </button>
          <input
            ref={archiveInput}
            className={s.fileInput}
            type="file"
            accept=".json,application/json"
            onChange={handleImport}
          />
          <button type="button" onClick={() => labelsInput.current?.click()}>
            Импортировать пометки
          </button>
          <input
            ref={labelsInput}
            className={s.fileInput}
            type="file"
            accept=".json,application/json"
            onChange={handleImport}
          />
        </div>
        <p className={s.hint}>
          Сначала выберите Telegram-экспорт, затем файл пометок (необязательно).
          Файлы читаются только в этом браузере; исходники не изменяются и никуда не отправляются.
        </p>
        {notice && <p className={s.notice} role="status">{notice}</p>}
        {error && <p className={s.error} role="alert">{error}</p>}
      </section>

      <form className={s.addForm} onSubmit={addManualText}>
        <label htmlFor="new-library-text">Добавить текст или заметку</label>
        <textarea
          id="new-library-text"
          value={newText}
          onChange={(event) => setNewText(event.target.value)}
          placeholder="Вставьте свой текст или набросок"
          rows={3}
        />
        <button type="submit" disabled={!newText.trim()}>Добавить в «Дописать»</button>
      </form>

      <div className={s.controls}>
        <div className={s.filters} role="group" aria-label="Фильтр по статусу">
          {filters.map(({ value, label }) => (
            <button
              type="button"
              key={value}
              className={filter === value ? s.activeFilter : ''}
              aria-pressed={filter === value}
              onClick={() => {
                setFilter(value);
                setPage(0);
              }}
            >
              {label} <span>{counts[value]}</span>
            </button>
          ))}
        </div>
        <input
          className={s.search}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(0);
          }}
          placeholder="Поиск по текстам и ID"
          aria-label="Поиск по текстам и ID"
        />
      </div>

      {filteredEntries.length === 0 ? (
        <div className={s.empty}>
          {entries.length === 0
            ? 'Импортируйте архив или добавьте текст вручную — записи сохранятся в этом браузере.'
            : 'В этой категории пока нет текстов. Попробуйте другой статус или поиск.'}
        </div>
      ) : (
        <>
          <div className={s.list} aria-live="polite">
            {visibleEntries.map((entry) => (
              <article className={s.entry} key={entry.id}>
                <div className={s.entryHeader}>
                  <div className={s.meta}>
                    <strong>{entry.sender || entry.senderId || 'Текст без автора'}</strong>
                    <span>
                      {entry.id.startsWith('manual-') ? 'Добавлен вручную' : `ID ${entry.id}`}
                      {entry.date && ` · ${formatDate(entry.date)}`}
                    </span>
                    {entry.forwarded && <span className={s.forwarded}>Переслано</span>}
                  </div>
                  <label className={s.status}>
                    <span className={s.srOnly}>Статус текста {entry.id}</span>
                    <select value={entry.status} onChange={(event) => updateStatus(entry.id, event.target.value)}>
                      {STATUSES.map(({ value, label }) => <option value={value} key={value}>{label}</option>)}
                    </select>
                  </label>
                </div>
                <p className={s.preview}>{entry.text.slice(0, 360)}{entry.text.length > 360 ? '…' : ''}</p>
                {entry.text.length > 360 && (
                  <details className={s.details}>
                    <summary>Показать полный текст</summary>
                    <p>{entry.text}</p>
                  </details>
                )}
                <div className={s.entryFooter}>
                  <span className={s.statusBadge}>{STATUS_LABELS[entry.status] ?? STATUS_LABELS.new}</span>
                  <button type="button" onClick={() => openInGenerator(entry)}>
                    Черновик в генератор
                  </button>
                </div>
              </article>
            ))}
          </div>
          <nav className={s.pagination} aria-label="Страницы текстов">
            <button type="button" disabled={page === 0} onClick={() => setPage((value) => value - 1)}>
              Назад
            </button>
            <span>{page + 1} / {pageCount} · {filteredEntries.length} текстов</span>
            <button type="button" disabled={page + 1 >= pageCount} onClick={() => setPage((value) => value + 1)}>
              Дальше
            </button>
          </nav>
        </>
      )}
    </section>
  );
}
