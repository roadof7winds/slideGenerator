import { useCallback } from 'react';
import { DEFAULT_SETTINGS } from '../../config/defaults';
import { useLocalStorage } from '../../shared/useLocalStorage';

export function useSettings() {
  const [stored, setStored] = useLocalStorage('sg:settings', DEFAULT_SETTINGS);
  const settings = { ...DEFAULT_SETTINGS, ...stored };

  const update = useCallback((patch) => setStored((prev) => ({ ...DEFAULT_SETTINGS, ...prev, ...patch })), [setStored]);

  return [settings, update];
}
