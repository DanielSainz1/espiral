import { AnimatePresence, motion } from 'framer-motion';
import { MONTHS, type YM, type YMD } from '../lib/dates';
import { formatCents } from '../lib/money';
import type { MonthSummary } from '../lib/schedule';
import { RollingAmount } from './RollingAmount';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function summaryTitle(s: MonthSummary, ym: YM, today: YMD): string {
  const distance = Math.abs(ym.y * 12 + ym.m - (today.y * 12 + today.m));
  const name = MONTHS[ym.m] + (ym.y !== today.y && distance > 2 ? ` de ${ym.y}` : '');
  if (s.mode === 'current') return 'Queda este mes';
  if (s.mode === 'future') return `A pagar en ${name}`;
  return `Cargos de ${name}`;
}

const blurSwap = {
  initial: { opacity: 0, y: 6, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -6, filter: 'blur(6px)' },
  transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const },
};

export function Summary({ summary, ym, today }: { summary: MonthSummary; ym: YM; today: YMD }) {
  const s = summary;
  let detail: string;
  if (s.totalCount === 0) detail = s.mode === 'current' ? 'Sin cargos este mes' : 'Sin cargos previstos';
  else if (s.mode === 'current') detail = s.pendingCount > 0 ? `${plural(s.pendingCount, 'cargo pendiente', 'cargos pendientes')} · ${formatCents(s.totalCents)} en total` : `Todo pagado · ${formatCents(s.totalCents)} en total`;
  else if (s.mode === 'future') detail = plural(s.totalCount, 'cargo previsto', 'cargos previstos');
  else detail = plural(s.totalCount, 'cargo', 'cargos');
  const title = summaryTitle(s, ym, today);

  return (
    <section aria-live="polite" className="flex flex-col items-center pt-3 text-center">
      <p className="text-[50px] font-bold leading-[1.1] tracking-[-0.045em] sm:text-[58px]">
        <RollingAmount cents={s.headlineCents} />
      </p>
      <div className="relative mt-0.5 h-[22px] w-full overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p key={title} {...blurSwap} className="text-[15px] text-ink-2">{title}</motion.p>
        </AnimatePresence>
      </div>
      <div className="relative h-[20px] w-full overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p key={detail} {...blurSwap} className="text-[13px] text-ink-3 tnum">{detail}</motion.p>
        </AnimatePresence>
      </div>
    </section>
  );
}
