import { motion } from 'framer-motion';
import { MONTHS, type YM, type YMD } from '../lib/dates';
import { formatCents } from '../lib/money';
import type { MonthSummary } from '../lib/schedule';
import { AnimatedAmount } from './AnimatedAmount';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function summaryTitle(s: MonthSummary, ym: YM, today: YMD): string {
  const distance = Math.abs(ym.y * 12 + ym.m - (today.y * 12 + today.m));
  const name = MONTHS[ym.m] + (ym.y !== today.y && distance > 2 ? ` de ${ym.y}` : '');
  if (s.mode === 'current') return 'Queda este mes';
  if (s.mode === 'future') return `A pagar en ${name}`;
  return `Cargos de ${name}`;
}

export function Summary({ summary, ym, today }: { summary: MonthSummary; ym: YM; today: YMD }) {
  const s = summary;
  let detail: string;
  if (s.totalCount === 0) detail = s.mode === 'current' ? 'Sin cargos este mes' : 'Sin cargos previstos';
  else if (s.mode === 'current') detail = s.pendingCount > 0 ? `${plural(s.pendingCount, 'cargo pendiente', 'cargos pendientes')} · ${formatCents(s.totalCents)} en total` : `Todo pagado · ${formatCents(s.totalCents)} en total`;
  else if (s.mode === 'future') detail = plural(s.totalCount, 'cargo previsto', 'cargos previstos');
  else detail = `${plural(s.totalCount, 'cargo', 'cargos')} según su fecha de renovación`;

  return (
    <section aria-live="polite" className="px-1">
      <motion.p key={summaryTitle(s, ym, today)} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[15px] font-medium text-ink-2">
        {summaryTitle(s, ym, today)}
      </motion.p>
      <h1 className="mt-0.5 text-[50px] font-bold leading-[1.05] tracking-[-0.045em] sm:text-[60px]">
        <AnimatedAmount cents={s.headlineCents} split restClassName="text-[0.56em] font-semibold tracking-[-0.03em]" />
      </h1>
      <p className="mt-1.5 text-[15px] text-ink-2 tnum">{detail}</p>
    </section>
  );
}
