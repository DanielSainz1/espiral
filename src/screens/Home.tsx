import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import type { YM } from '../lib/dates';
import { summarizeMonth } from '../lib/schedule';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { Header } from '../components/Header';
import { Summary } from '../components/Summary';
import { SpiralCalendar } from '../components/SpiralCalendar';
import { UpcomingList } from '../components/UpcomingList';
import { DaySheet } from '../components/DaySheet';
import { MonthPicker } from '../components/MonthPicker';

interface Props {
  ym: YM;
  dir: number;
  setMonth(ym: YM): void;
  shiftMonth(delta: number): void;
  resolvedTheme: 'light' | 'dark';
  navigate(r: string): void;
}

const rise = (i: number) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0, transition: { delay: 0.04 + i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } } });

export function Home({ ym, dir, setMonth, shiftMonth, resolvedTheme, navigate }: Props) {
  const store = useStore();
  const ui = useUI();
  const { today } = store;
  const subs = store.data.subscriptions;
  const summary = useMemo(() => summarizeMonth(subs, ym, today), [subs, ym, today]);
  const demo = subs.some((s) => s.demo);

  return (
    <div className="safe-top safe-x mx-auto w-full max-w-[1080px] pb-28">
      <Header
        resolvedTheme={resolvedTheme}
        demo={demo}
        onToggleTheme={() => store.setSettings({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' })}
        onStats={() => navigate('#/estadisticas')}
        onManage={() => ui.openSheet('manage')}
        onSettings={() => ui.openSheet('settings')}
      />
      <div className="mt-3 grid gap-8 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        <div className="min-w-0 space-y-7">
          <motion.div {...rise(0)}>
            <Summary summary={summary} ym={ym} today={today} />
          </motion.div>
          <motion.div {...rise(1)}>
            <SpiralCalendar
              ym={ym}
              dir={dir}
              today={today}
              charges={summary.all}
              onMonthChange={shiftMonth}
              onToday={() => setMonth({ y: today.y, m: today.m })}
              onOpenPicker={() => ui.openSheet('monthPicker')}
              onDay={ui.openDay}
            />
          </motion.div>
        </div>
        <motion.div {...rise(2)} className="min-w-0 lg:pt-[118px]">
          <UpcomingList summary={summary} ym={ym} today={today} subs={subs} onEdit={(id) => ui.openForm({ mode: 'edit', id })} onAdd={() => ui.openForm({ mode: 'new' })} onDemo={store.loadDemo} />
        </motion.div>
      </div>

      <motion.button
        type="button"
        onClick={() => ui.openForm({ mode: 'new' })}
        aria-label="Añadir suscripción"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, transition: { delay: 0.3, type: 'spring', stiffness: 400, damping: 22 } }}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.05 }}
        className="fixed z-40 grid h-[56px] w-[56px] place-items-center rounded-full bg-ink text-bg"
        style={{ right: 'max(env(safe-area-inset-right), 20px)', bottom: 'max(calc(env(safe-area-inset-bottom) + 12px), 24px)', boxShadow: 'var(--shadow-soft)' }}
      >
        <Plus size={26} strokeWidth={2.4} />
      </motion.button>

      <DaySheet date={ui.day} charges={summary.all} today={today} />
      <MonthPicker
        open={ui.sheet === 'monthPicker'}
        onClose={ui.closeSheet}
        value={ym}
        today={today}
        onPick={(v) => {
          setMonth(v);
          ui.closeSheet();
        }}
      />
    </div>
  );
}
