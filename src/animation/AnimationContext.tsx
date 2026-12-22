import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { MotionContextValue, MotionPreference } from './types';
import { loadReducedMotionPreference, saveReducedMotionPreference } from '../store';

export const MotionContext = createContext<MotionContextValue>({
  reducedMotion: false,
  preference: 'standard',
  setPreference: async () => {},
  getDuration: (ms: number) => ms,
});

export interface MotionProviderProps {
  children: React.ReactNode;
  initialReducedMotion?: boolean;
}

export function MotionProvider({ children, initialReducedMotion }: MotionProviderProps) {
  const [reducedMotion, setReducedMotion] = useState<boolean>(initialReducedMotion ?? false);

  useEffect(() => {
    if (initialReducedMotion !== undefined) {
      return;
    }
    let active = true;
    loadReducedMotionPreference().then((saved) => {
      if (active) {
        setReducedMotion(saved);
      }
    });
    return () => {
      active = false;
    };
  }, [initialReducedMotion]);

  const setPreference = useCallback(async (pref: MotionPreference) => {
    const isReduced = pref === 'reduced';
    setReducedMotion(isReduced);
    await saveReducedMotionPreference(isReduced);
  }, []);

  const getDuration = useCallback(
    (standardDurationMs: number): number => {
      if (reducedMotion) return 0;
      return standardDurationMs;
    },
    [reducedMotion],
  );

  const value: MotionContextValue = useMemo(
    () => ({
      reducedMotion,
      preference: reducedMotion ? 'reduced' : 'standard',
      setPreference,
      getDuration,
    }),
    [reducedMotion, setPreference, getDuration],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotion(): MotionContextValue {
  return useContext(MotionContext);
}
