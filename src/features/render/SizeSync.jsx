import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const SizeSyncContext = createContext({ cap: null, report: () => {} });

// Каждый слайд сообщает, какой размер шрифта ему подошёл бы сам по себе.
// В режиме «единый размер» все слайды, кроме обложки, берут самый мелкий из них.
export function SizeSyncProvider({ slides, enabled, children }) {
  const [natural, setNatural] = useState({});

  const report = useCallback(
    (id, size) => setNatural((prev) => (prev[id] === size ? prev : { ...prev, [id]: size })),
    [],
  );

  const cap = useMemo(() => {
    if (!enabled) return null;
    const sizes = slides.filter((s) => s.block.type !== 'cover').map((s) => natural[s.id]).filter(Boolean);
    return sizes.length ? Math.min(...sizes) : null;
  }, [enabled, slides, natural]);

  const value = useMemo(() => ({ cap, report }), [cap, report]);
  return <SizeSyncContext.Provider value={value}>{children}</SizeSyncContext.Provider>;
}

export const useSizeSync = () => useContext(SizeSyncContext);
