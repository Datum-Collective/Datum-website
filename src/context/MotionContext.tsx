import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type MotionPreference = 'system' | 'on' | 'off';

interface MotionContextValue {
  /** Whether anything may animate right now. */
  motionEnabled: boolean;
  /** 'system' follows prefers-reduced-motion; 'on'/'off' is the visitor's explicit choice. */
  preference: MotionPreference;
  setPreference: (preference: MotionPreference) => void;
}

const STORAGE_KEY = 'datum_motion';
const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';

const MotionContext = createContext<MotionContextValue>({
  motionEnabled: true,
  preference: 'system',
  setPreference: () => {},
});

function readStoredPreference(): MotionPreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'on' || stored === 'off' ? stored : 'system';
  } catch {
    return 'system';
  }
}

function systemReducesMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.(REDUCE_QUERY).matches;
}

export const MotionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [preference, setPreferenceState] = useState<MotionPreference>(readStoredPreference);
  const [systemReduce, setSystemReduce] = useState(systemReducesMotion);

  useEffect(() => {
    const mql = window.matchMedia?.(REDUCE_QUERY);
    if (!mql) return;
    const onChange = (e: MediaQueryListEvent) => setSystemReduce(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const setPreference = useCallback((next: MotionPreference) => {
    setPreferenceState(next);
    try {
      if (next === 'system') localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage unavailable (private window, blocked site data): keep the choice for this session only.
    }
  }, []);

  const motionEnabled = preference === 'system' ? !systemReduce : preference === 'on';

  useEffect(() => {
    document.documentElement.dataset.motion = motionEnabled ? 'on' : 'off';
  }, [motionEnabled]);

  const value = useMemo(
    () => ({ motionEnabled, preference, setPreference }),
    [motionEnabled, preference, setPreference],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
};

export const useMotion = () => useContext(MotionContext);
