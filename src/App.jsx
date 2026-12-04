import { useDeferredValue } from 'react';
import { TextInput } from './features/editor/TextInput';
import { ExportPanel } from './features/export/ExportPanel';
import { FontWarning } from './features/fonts/FontWarning';
import { SizeSyncProvider } from './features/render/SizeSync';
import { SettingsPanel } from './features/settings/SettingsPanel';
import { useSettings } from './features/settings/useSettings';
import { SlideList } from './features/slides/SlideList';
import { useSlides } from './features/slides/useSlides';
import s from './App.module.scss';

export default function App() {
  const [settings, updateSettings] = useSettings();
  const { text, slides, setText, move, remove, updateMeta } = useSlides();
  // Слайды перерисовываются с подбором шрифта — не тормозим ввод текста
  const deferredSlides = useDeferredValue(slides);

  return (
    <div className={s.app}>
      <header className={s.header}>
        <h1>Генератор слайдов</h1>
        <span>Instagram-карусель · 1080×1350</span>
      </header>

      <FontWarning />

      <SizeSyncProvider slides={deferredSlides} enabled={settings.uniformSize}>
        <main className={s.main}>
          <div className={s.column}>
            <TextInput value={text} onChange={setText} />
            <SlideList
              slides={deferredSlides}
              settings={settings}
              onMove={move}
              onRemove={remove}
              onMeta={updateMeta}
            />
          </div>
          <div className={s.column}>
            <SettingsPanel settings={settings} onChange={updateSettings} />
            <ExportPanel slides={deferredSlides} settings={settings} />
          </div>
        </main>
      </SizeSyncProvider>
    </div>
  );
}
