import { createContext, useContext, useEffect, useState } from 'react';
import { loadFonts } from './loadFonts';

const FontsContext = createContext({ status: 'loading', fonts: [], css: '' });

export function FontsProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', fonts: [], css: '' });

  useEffect(() => {
    loadFonts().then(({ fonts, css }) => setState({ status: 'ready', fonts, css }));
  }, []);

  return <FontsContext.Provider value={state}>{children}</FontsContext.Provider>;
}

export const useFonts = () => useContext(FontsContext);

export const useMissingFonts = () => useFonts().fonts.filter((f) => !f.ok);
