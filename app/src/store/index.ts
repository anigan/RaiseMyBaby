import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AppData, Baby, DiaperLog, FeedLog, GrowthLog, PumpLog, Settings, Vaccine } from '@/lib/types';
import { DEFAULT_SETTINGS, EMPTY_DATA } from '@/lib/validate';

type Collections = Omit<AppData, 'settings'>;
type CollectionKey = keyof Collections;
type ItemOf<K extends CollectionKey> = Collections[K][number];

interface State extends AppData {
  hydrated: boolean;
  upsert: <K extends CollectionKey>(key: K, item: ItemOf<K>) => void;
  remove: <K extends CollectionKey>(key: K, id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  /** Removes a baby and every record that belongs to it; returns what was removed for side-effect cleanup. */
  removeBaby: (id: string) => { diapers: DiaperLog[]; vaccines: Vaccine[] };
  replaceAll: (data: AppData) => void;
  /** Firebase uid of the account this phone's cached data belongs to (undefined = pre-sync local data). */
  ownerUid?: string;
  /** Wipes everything cached on this phone (used on sign-out and when a different account signs in). */
  resetLocal: () => void;
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...EMPTY_DATA,
      hydrated: false,
      upsert: (key, item) =>
        set((s) => {
          const list = s[key] as { id: string }[];
          const i = list.findIndex((x) => x.id === item.id);
          const next = i >= 0 ? list.map((x, j) => (j === i ? item : x)) : [...list, item];
          return { [key]: next } as Partial<State>;
        }),
      remove: (key, id) =>
        set((s) => ({ [key]: (s[key] as { id: string }[]).filter((x) => x.id !== id) }) as Partial<State>),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      removeBaby: (id) => {
        const s = get();
        const removed = {
          diapers: s.diapers.filter((d) => d.babyId === id),
          vaccines: s.vaccines.filter((v) => v.babyId === id),
        };
        const babies = s.babies.filter((b) => b.id !== id);
        set({
          babies,
          feeds: s.feeds.filter((x) => x.babyId !== id),
          pumps: s.pumps.filter((x) => x.babyId !== id),
          diapers: s.diapers.filter((x) => x.babyId !== id),
          growth: s.growth.filter((x) => x.babyId !== id),
          vaccines: s.vaccines.filter((x) => x.babyId !== id),
          settings: {
            ...s.settings,
            activeBabyId: s.settings.activeBabyId === id ? babies[0]?.id : s.settings.activeBabyId,
          },
        });
        return removed;
      },
      replaceAll: (data) => set({ ...data }),
      ownerUid: undefined,
      resetLocal: () => set({ ...EMPTY_DATA, settings: { ...DEFAULT_SETTINGS }, ownerUid: undefined }),
    }),
    {
      name: 'rmb-state',
      version: 2,
      storage: createJSONStorage(() => Storage),
      // v1 → v2: Google Drive backup settings were removed; the extra keys are simply ignored.
      migrate: (persisted) => persisted as AppData,
      partialize: (s): AppData & { ownerUid?: string } => ({
        ownerUid: s.ownerUid,
        babies: s.babies,
        feeds: s.feeds,
        pumps: s.pumps,
        diapers: s.diapers,
        growth: s.growth,
        vaccines: s.vaccines,
        settings: s.settings,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppData> & { ownerUid?: string };
        const { lastBackupAt: _l, backupAccount: _b, autoBackup: _a, ...settings } = (p.settings ?? {}) as Partial<Settings> &
          Record<'lastBackupAt' | 'backupAccount' | 'autoBackup', unknown>;
        return { ...current, ...p, settings: { ...DEFAULT_SETTINGS, ...settings } };
      },
      onRehydrateStorage: () => () => useStore.setState({ hydrated: true }),
    },
  ),
);

export const getData = (): AppData => {
  const s = useStore.getState();
  return {
    babies: s.babies,
    feeds: s.feeds,
    pumps: s.pumps,
    diapers: s.diapers,
    growth: s.growth,
    vaccines: s.vaccines,
    settings: s.settings,
  };
};

export function useActiveBaby(): Baby | undefined {
  return useStore((s) => s.babies.find((b) => b.id === s.settings.activeBabyId) ?? s.babies[0]);
}

export const useUnits = () => useStore((s) => s.settings.units);

export const byNewest = <T extends { start?: string; time?: string; date?: string }>(a: T, b: T) =>
  (b.start ?? b.time ?? b.date ?? '').localeCompare(a.start ?? a.time ?? a.date ?? '');

export type { FeedLog, PumpLog, GrowthLog };
