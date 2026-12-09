import { useDeferredValue, useState } from 'react';
import { TextInput } from './features/editor/TextInput';
import { ExportPanel } from './features/export/ExportPanel';
import { FontWarning } from './features/fonts/FontWarning';
import { SizeSyncProvider } from './features/render/SizeSync';
import { SettingsPanel } from './features/settings/SettingsPanel';
import { useSettings } from './features/settings/useSettings';
import { SlideList } from './features/slides/SlideList';
import { useSlides } from './features/slides/useSlides';
import { TextLibrary } from './features/text-library/TextLibrary';
import s from './App.module.scss';

export default function App() {
  const [settings, updateSettings] = useSettings();
  const { text, slides, setText, move, remove, updateMeta } = useSlides();
  const [activeTab, setActiveTab] = useState('slides');
  // Слайды перерисовываются с подбором шрифта — не тормозим ввод текста
  const deferredSlides = useDeferredValue(slides);

  const useLibraryText = (draft) => {
    setText(draft);
    setActiveTab('slides');
  };

  return (
    <div className={s.app}>
      <header className={s.header}>
        <h1>Генератор слайдов</h1>
        <span>Instagram-карусель · 1080×1350</span>
      </header>

      <nav className={s.tabs} role="tablist" aria-label="Разделы приложения">
        <button
          id="slides-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'slides'}
          aria-controls="slides-panel"
          className={activeTab === 'slides' ? s.activeTab : ''}
          onClick={() => setActiveTab('slides')}
        >
          Слайды
        </button>
        <button
          id="texts-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'texts'}
          aria-controls="texts-panel"
          className={activeTab === 'texts' ? s.activeTab : ''}
          onClick={() => setActiveTab('texts')}
        >
          Тексты
        </button>
      </nav>

      <FontWarning />

      {activeTab === 'slides' ? (
        <SizeSyncProvider slides={deferredSlides} enabled={settings.uniformSize}>
          <main className={s.main} id="slides-panel" role="tabpanel" aria-labelledby="slides-tab">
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
      ) : (
        <main className={s.libraryMain} id="texts-panel" role="tabpanel" aria-labelledby="texts-tab">
          <TextLibrary onUseText={useLibraryText} />
        </main>
      )}
    </div>
  );
}
