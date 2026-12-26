import { AnimatePresence, motion } from 'framer-motion';
import { CalendarCheck2, Plus } from 'lucide-react';
import { addMonths, formatUpcoming, MONTHS, relativeDay, type YM, type YMD } from '../lib/dates';
import { formatCents } from '../lib/money';
import { nextCharges, type Charge, type MonthSummary } from '../lib/schedule';
import type { Subscription } from '../lib/types';
import { SubIcon } from './ServiceIcon';
import { SectionTitle } from './controls';

interface Props {
  summary: MonthSummary;
  ym: YM;
  today: YMD;
  subs: Subscription[];
  onEdit(id: string): void;
  onAdd(): void;
  onDemo(): void;
}

export function ChargeRow({ c, today, onClick, index = 0 }: { c: Charge; today: YMD; onClick?(): void; index?: number }) {
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index, 8) * 0.035, duration: 0.3, ease: [0.22, 1, 0.36, 1] } }}
      exit={{ opacity: 0, x: -12, transition: { duration: 0.18 } }}
    >
      <button type="button" onClick={onClick} className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-left transition-colors hover:bg-fill active:bg-fill">
        <SubIcon sub={c.sub} size={42} />
        <span className="min-w-0 flex-1 border-b border-line pb-2.5 pt-0.5 group-last:border-0">
          <span className="flex items-baseline gap-3">
            <span className="min-w-0 flex-1 truncate text-[16px] font-semibold tracking-[-0.01em]">{c.sub.name}</span>
            <span className="shrink-0 text-[16px] font-semibold tnum">{formatCents(c.amountCents)}</span>
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[14px] text-ink-2">
            <span className="truncate">
              {relativeDay(today, c.date)} · {formatUpcoming(c.date, today)}
            </span>
            {c.sub.cycle === 'yearly' && <span className="rounded-md bg-fill px-1.5 py-px text-[11px] font-semibold uppercase tracking-wide text-ink-2">Anual</span>}
          </span>
        </span>
      </button>
    </motion.li>
  );
}

export function UpcomingList({ summary, ym, today, subs, onEdit, onAdd, onDemo }: Props) {
  const title = summary.mode === 'past' ? 'Cargos del mes' : 'Próximos cargos';
  const active = subs.filter((s) => !s.paused);

  let empty: React.ReactNode = null;
  if (summary.listed.length === 0) {
    if (subs.length === 0) {
      empty = (
        <EmptyCard
          title="Aún no tienes suscripciones"
          text="Añade la primera y verás cada cargo en su día del calendario."
          actions={
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={onAdd} className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[14px] font-semibold text-bg active:scale-95">
                <Plus size={16} strokeWidth={2.6} /> Añadir suscripción
              </button>
              <button type="button" onClick={onDemo} className="rounded-full bg-fill px-4 py-2 text-[14px] font-semibold active:scale-95">
                Ver demostración
              </button>
            </div>
          }
        />
      );
    } else {
      const from: YMD = summary.mode === 'future' ? { ...addMonths(ym, 1), d: 1 } : today;
      const next = nextCharges(active, from, 1)[0];
      const nextText = next ? `Próximo cargo: ${next.sub.name}, ${formatUpcoming(next.date, today)} · ${formatCents(next.amountCents)}` : 'No hay cargos previstos.';
      empty =
        summary.mode === 'current' ? (
          <EmptyCard icon title="Todo al día este mes" text={nextText} />
        ) : (
          <EmptyCard title={`Sin cargos en ${MONTHS[ym.m]}`} text={summary.mode === 'future' ? nextText : 'Ese mes no tuvo renovaciones previstas.'} />
        );
    }
  }

  return (
    <section aria-label={title}>
      <SectionTitle aside={summary.listed.length > 0 ? <span className="text-[13px] text-ink-3 tnum">{summary.listed.length}</span> : undefined}>{title}</SectionTitle>
      {empty ?? (
        <ul className="-mx-2">
          <AnimatePresence initial={false} mode="popLayout">
            {summary.listed.map((c, i) => (
              <ChargeRow key={`${c.sub.id}-${c.date.m}`} c={c} today={today} index={i} onClick={() => onEdit(c.sub.id)} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}

function EmptyCard({ title, text, icon, actions }: { title: string; text: string; icon?: boolean; actions?: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="rounded-[22px] border border-line px-6 py-8 text-center">
      {icon && (
        <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', delay: 0.1, stiffness: 300, damping: 18 }} className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent">
          <CalendarCheck2 size={24} />
        </motion.span>
      )}
      <p className="text-[17px] font-semibold tracking-[-0.01em]">{title}</p>
      <p className="mx-auto mt-1 max-w-[300px] text-[14px] text-ink-2">{text}</p>
      {actions}
    </motion.div>
  );
}
