import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import type { YMD } from '../lib/dates';

export type FormTarget = { mode: 'new'; day?: number; month?: number } | { mode: 'edit'; id: string };

export interface ToastMsg {
  id: number;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface UI {
  form: FormTarget | null;
  openForm(t: FormTarget): void;
  closeForm(): void;
  day: YMD | null;
  openDay(d: YMD): void;
  closeDay(): void;
  sheet: 'manage' | 'settings' | 'monthPicker' | null;
  openSheet(s: 'manage' | 'settings' | 'monthPicker'): void;
  closeSheet(): void;
  toast: ToastMsg | null;
  showToast(t: Omit<ToastMsg, 'id'>): void;
  dismissToast(): void;
}

const Ctx = createContext<UI | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [form, setForm] = useState<FormTarget | null>(null);
  const [day, setDay] = useState<YMD | null>(null);
  const [sheet, setSheet] = useState<UI['sheet']>(null);
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const seq = useRef(0);

  const dismissToast = useCallback(() => setToast(null), []);
  const showToast = useCallback((t: Omit<ToastMsg, 'id'>) => {
    window.clearTimeout(timer.current);
    setToast({ ...t, id: ++seq.current });
    timer.current = window.setTimeout(() => setToast(null), t.onAction ? 6000 : 3200);
  }, []);

  const value = useMemo<UI>(
    () => ({
      form,
      openForm: setForm,
      closeForm: () => setForm(null),
      day,
      openDay: setDay,
      closeDay: () => setDay(null),
      sheet,
      openSheet: setSheet,
      closeSheet: () => setSheet(null),
      toast,
      showToast,
      dismissToast,
    }),
    [form, day, sheet, toast, showToast, dismissToast],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUI(): UI {
  const u = useContext(Ctx);
  if (!u) throw new Error('useUI outside UIProvider');
  return u;
}
