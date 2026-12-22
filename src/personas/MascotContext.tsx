import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { CompanionPose } from './companionIllustrations';
import { CURATED_MASCOTS, MascotInfo } from './curatedMascots';
import { loadMascotPreference, saveMascotPreference } from '../store';

export * from './curatedMascots';

export interface MascotContextValue {
  activeMascotId: string;
  activeMascot: MascotInfo;
  availableMascots: MascotInfo[];
  supportedPoses: CompanionPose[];
  setActiveMascotId: (id: string) => Promise<void>;
}

export const MascotContext = createContext<MascotContextValue>({
  activeMascotId: 'pierre',
  activeMascot: CURATED_MASCOTS[0],
  availableMascots: CURATED_MASCOTS,
  supportedPoses: ['presenting', 'listening', 'speaking', 'thinking', 'celebrating', 'encouraging'],
  setActiveMascotId: async () => {},
});

export interface MascotProviderProps {
  children: React.ReactNode;
  initialMascotId?: string;
}

export function MascotProvider({ children, initialMascotId }: MascotProviderProps) {
  const [activeMascotId, setActiveMascotIdState] = useState<string>(initialMascotId ?? 'pierre');

  useEffect(() => {
    if (initialMascotId !== undefined) {
      return;
    }
    let active = true;
    loadMascotPreference().then((saved) => {
      if (!active) return;
      if (CURATED_MASCOTS.some((m) => m.id === saved)) {
        setActiveMascotIdState(saved);
      }
    });
    return () => {
      active = false;
    };
  }, [initialMascotId]);

  const activeMascot = useMemo(
    () => CURATED_MASCOTS.find((m) => m.id === activeMascotId) ?? CURATED_MASCOTS[0],
    [activeMascotId],
  );

  const setActiveMascotId = useCallback(async (id: string) => {
    setActiveMascotIdState(id);
    await saveMascotPreference(id);
  }, []);

  const value: MascotContextValue = useMemo(
    () => ({
      activeMascotId,
      activeMascot,
      availableMascots: CURATED_MASCOTS,
      supportedPoses: ['presenting', 'listening', 'speaking', 'thinking', 'celebrating', 'encouraging'],
      setActiveMascotId,
    }),
    [activeMascotId, activeMascot, setActiveMascotId],
  );

  return <MascotContext.Provider value={value}>{children}</MascotContext.Provider>;
}

export function useMascot(): MascotContextValue {
  return useContext(MascotContext);
}
