import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { get, set } from 'idb-keyval';
import { DEFAULT_SETTINGS, type AppData, type Settings, type Subscription } from '../lib/types';
import { todayYMD, type YMD } from '../lib/dates';
import { buildDemoSubscriptions } from '../data/demo';
import { newId } from '../lib/id';
import { buildWidgetSnapshot } from '../widgets/snapshot';

const KEY = 'espiral:data:v1';
const SNAPSHOT_KEY = 'espiral:widget-snapshot:v1';

export type NewSubscription = Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>;

interface Store {
  loaded: boolean;
  persistError: boolean;
  data: AppData;
  today: YMD;
  add(sub: NewSubscription): Subscription;
  update(id: string, patch: Partial<NewSubscription>): void;
  remove(id: string): Subscription | undefined;
  restore(sub: Subscription): void;
  setSettings(patch: Partial<Settings>): void;
  loadDemo(): void;
  clearDemo(): void;
  replaceAll(data: AppData): void;
  resetAll(): void;
}

const Ctx = createContext<Store | null>(null);

const EMPTY: AppData = { version: 1, subscriptions: [], settings: DEFAULT_SETTINGS };

function useToday(): YMD {
  const [today, setToday] = useState(() => todayYMD());
  useEffect(() => {
    const tick = () => setToday((prev) => {
      const t = todayYMD();
      return t.y === prev.y && t.m === prev.m && t.d === prev.d ? prev : t;
    });
    const iv = window.setInterval(tick, 30_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(iv);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return today;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [persistError, setPersistError] = useState(false);
  const today = useToday();
  const saveTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    get<AppData>(KEY)
      .then((stored) => {
        if (!alive) return;
        if (stored && Array.isArray(stored.subscriptions)) {
          setData({ version: 1, subscriptions: stored.subscriptions, settings: { ...DEFAULT_SETTINGS, ...stored.settings } });
        }
      })
      .catch(() => setPersistError(true))
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      Promise.all([set(KEY, data), set(SNAPSHOT_KEY, buildWidgetSnapshot(data.subscriptions, todayYMD()))])
        .then(() => setPersistError(false))
        .catch(() => setPersistError(true));
      try {
        localStorage.setItem('espiral:theme', JSON.stringify(data.settings.theme));
      } catch {
        /* private mode: theme falls back to system on first paint */
      }
    }, 120);
  }, [data, loaded]);

  const mutateSubs = useCallback((fn: (subs: Subscription[]) => Subscription[]) => {
    setData((d) => ({ ...d, subscriptions: fn(d.subscriptions) }));
  }, []);

  const dataRef = useRef(data);
  dataRef.current = data;

  const api = useMemo<Omit<Store, 'loaded' | 'persistError' | 'data' | 'today'>>(
    () => ({
      add(input) {
        const now = Date.now();
        const sub: Subscription = { ...input, id: newId(), createdAt: now, updatedAt: now };
        mutateSubs((subs) => [...subs, sub]);
        return sub;
      },
      update(id, patch) {
        mutateSubs((subs) => subs.map((s) => (s.id === id ? { ...s, ...patch, updatedAt: Date.now() } : s)));
      },
      remove(id) {
        const found = dataRef.current.subscriptions.find((s) => s.id === id);
        mutateSubs((subs) => subs.filter((s) => s.id !== id));
        return found;
      },
      restore(sub) {
        mutateSubs((subs) => (subs.some((s) => s.id === sub.id) ? subs : [...subs, sub]));
      },
      setSettings(patch) {
        setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
      },
      loadDemo() {
        mutateSubs((subs) => [...subs.filter((s) => !s.demo), ...buildDemoSubscriptions()]);
        setData((d) => ({ ...d, settings: { ...d.settings, onboarded: true } }));
      },
      clearDemo() {
        mutateSubs((subs) => subs.filter((s) => !s.demo));
      },
      replaceAll(next) {
        setData(next);
      },
      resetAll() {
        setData((d) => ({ version: 1, subscriptions: [], settings: { ...DEFAULT_SETTINGS, theme: d.settings.theme, onboarded: true } }));
      },
    }),
    [mutateSubs],
  );

  const value = useMemo<Store>(() => ({ ...api, data, loaded, persistError, today }), [api, data, loaded, persistError, today]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
