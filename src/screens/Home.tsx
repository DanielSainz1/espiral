import { motion } from 'framer-motion';
import { useMemo } from 'react';
import type { YM } from '../lib/dates';
import { summarizeMonth } from '../lib/schedule';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { NavBar } from '../components/Header';
import { Summary } from '../components/Summary';
import { SpiralCalendar } from '../components/SpiralCalendar';
import { UpcomingList } from '../components/UpcomingList';
import { DaySheet } from '../components/DaySheet';
import { MonthPicker } from '../components/MonthPicker';

interface Props {
  ym: YM;
  setMonth(ym: YM): void;
  shiftMonth(delta: number): void;
}

const rise = (i: number) => ({
  initial: { opacity: 0, y: 16, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { delay: 0.04 + i * 0.07, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
});

export function Home({ ym, setMonth, shiftMonth }: Props) {
  const store = useStore();
  const ui = useUI();
  const { today } = store;
  const subs = store.data.subscriptions;
  const summary = useMemo(() => summarizeMonth(subs, ym, today), [subs, ym, today]);

  return (
    <div className="safe-top safe-x mx-auto w-full max-w-[1040px] pb-32">
      <NavBar title="Suscripciones" demo={subs.some((s) => s.demo)} onManage={() => ui.openSheet('manage')} onSettings={() => ui.openSheet('settings')} />
      <div className="mt-2 grid gap-9 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
        <div className="mx-auto w-full max-w-[460px] min-w-0 space-y-8 lg:max-w-none">
          <motion.div {...rise(0)}>
            <Summary summary={summary} ym={ym} today={today} />
          </motion.div>
          <motion.div {...rise(1)}>
            <SpiralCalendar
              ym={ym}
              today={today}
              subs={subs}
              onMonthChange={shiftMonth}
              onToday={() => setMonth({ y: today.y, m: today.m })}
              onOpenPicker={() => ui.openSheet('monthPicker')}
              onDay={ui.openDay}
            />
          </motion.div>
        </div>
        <motion.div {...rise(2)} className="mx-auto w-full max-w-[460px] min-w-0 lg:pt-[150px]">
          <UpcomingList summary={summary} ym={ym} today={today} subs={subs} onEdit={(id) => ui.openForm({ mode: 'edit', id })} onAdd={() => ui.openForm({ mode: 'new' })} onDemo={store.loadDemo} />
        </motion.div>
      </div>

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
