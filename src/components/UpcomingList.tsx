import { AnimatePresence, motion } from 'framer-motion';
import { CalendarCheck2, ChevronDown, Pause, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { addMonths, MONTHS, MONTHS_SHORT, relativeDay, daysBetween, type YM, type YMD } from '../lib/dates';
import { formatCents } from '../lib/money';
import { nextCharges, type Charge, type MonthSummary } from '../lib/schedule';
import type { Subscription } from '../lib/types';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { SubIcon } from './ServiceIcon';
import { SwipeRow } from './SwipeRow';

interface Props {
  summary: MonthSummary;
  ym: YM;
  today: YMD;
  subs: Subscription[];
  onEdit(id: string): void;
  onAdd(): void;
  onDemo(): void;
}

export function shortDate(date: YMD, today: YMD): string {
  const base = `${date.d} ${MONTHS_SHORT[date.m]}`;
  return date.y !== today.y && Math.abs(daysBetween(today, date)) > 330 ? `${base} ${date.y}` : base;
}

export function useChargeActions() {
  const store = useStore();
  const ui = useUI();
  return {
    pause(sub: Subscription) {
      store.update(sub.id, { paused: true });
      ui.showToast({ text: `${sub.name} en pausa`, actionLabel: 'Deshacer', onAction: () => store.update(sub.id, { paused: false }) });
    },
    remove(sub: Subscription) {
      const removed = store.remove(sub.id);
      if (removed) ui.showToast({ text: `${removed.name} eliminada`, actionLabel: 'Deshacer', onAction: () => store.restore(removed) });
    },
  };
}

function Row({ c, today, onEdit, index }: { c: Charge; today: YMD; onEdit(): void; index: number }) {
  const actions = useChargeActions();
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { delay: 0.05 + Math.min(index, 8) * 0.04, duration: 0.42, ease: [0.22, 1, 0.36, 1] } }}
      exit={{ opacity: 0, y: -6, filter: 'blur(6px)', transition: { duration: 0.2 } }}
      className="-mx-2"
    >
      <SwipeRow
        label={`${c.sub.name}, ${formatCents(c.amountCents)}, ${relativeDay(today, c.date)}. Desliza para pausar o eliminar`}
        onTap={onEdit}
        actions={[
          { label: 'Pausar', icon: <Pause size={18} />, tone: 'warn', onAction: () => actions.pause(c.sub) },
          { label: 'Eliminar', icon: <Trash2 size={18} />, tone: 'danger', onAction: () => actions.remove(c.sub) },
        ]}
      >
        <div className="flex items-center gap-3 rounded-2xl px-2 py-[9px] transition-colors hover:bg-fill">
          <SubIcon sub={c.sub} size={34} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold leading-tight tracking-[-0.01em]">{c.sub.name}</p>
            <p className="mt-[3px] truncate text-[12.5px] leading-tight text-ink-2">
              {relativeDay(today, c.date)} · {shortDate(c.date, today)}
              {c.sub.cycle === 'yearly' && ' · anual'}
            </p>
          </div>
          <span className="shrink-0 text-[15px] font-semibold tnum">{formatCents(c.amountCents)}</span>
        </div>
      </SwipeRow>
    </motion.li>
  );
}

export function UpcomingList({ summary, ym, today, subs, onEdit, onAdd, onDemo }: Props) {
  const [sort, setSort] = useState<'date' | 'amount'>('date');
  const title = summary.mode === 'past' ? 'Cargos del mes' : 'Próximos cargos';
  const active = subs.filter((s) => !s.paused);
  const listed = useMemo(() => (sort === 'date' ? summary.listed : [...summary.listed].sort((a, b) => b.amountCents - a.amountCents)), [summary.listed, sort]);

  let empty: React.ReactNode = null;
  if (listed.length === 0) {
    if (subs.length === 0) {
      empty = (
        <EmptyCard
          title="Aún no tienes suscripciones"
          text="Añade la primera y la verás en su día del calendario."
          actions={
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={onAdd} className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[14px] font-semibold text-bg active:scale-95">
                <Plus size={16} strokeWidth={2.6} /> Añadir
              </button>
              <button type="button" onClick={onDemo} className="rounded-full bg-fill px-4 py-2 text-[14px] font-semibold active:scale-95">Ver demostración</button>
            </div>
          }
        />
      );
    } else {
      const from: YMD = summary.mode === 'future' ? { ...addMonths(ym, 1), d: 1 } : today;
      const next = nextCharges(active, from, 1)[0];
      const nextText = next ? `Próximo: ${next.sub.name}, ${shortDate(next.date, today)} · ${formatCents(next.amountCents)}` : 'No hay cargos previstos.';
      empty = summary.mode === 'current' ? <EmptyCard icon title="Todo al día este mes" text={nextText} /> : <EmptyCard title={`Sin cargos en ${MONTHS[ym.m]}`} text={summary.mode === 'future' ? nextText : 'Ese mes no tuvo renovaciones previstas.'} />;
    }
  }

  return (
    <section aria-label={title}>
      <div className="mb-1.5 flex items-center justify-between">
        <h2 className="text-[20px] font-bold tracking-[-0.02em]">{title}</h2>
        {listed.length > 1 && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setSort((s) => (s === 'date' ? 'amount' : 'date'))}
            aria-label={`Ordenar ${sort === 'date' ? 'por importe' : 'por fecha'}`}
            className="flex items-center gap-1 rounded-full bg-fill px-3 py-[6px] text-[13px] font-medium text-ink-2"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={sort} initial={{ opacity: 0, filter: 'blur(4px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(4px)' }}>
                {sort === 'date' ? 'Por fecha' : 'Por importe'}
              </motion.span>
            </AnimatePresence>
            <ChevronDown size={14} />
          </motion.button>
        )}
      </div>
      {empty ?? (
        <ul>
          <AnimatePresence initial={false} mode="popLayout">
            {listed.map((c, i) => (
              <Row key={`${c.sub.id}-${c.date.y}-${c.date.m}`} c={c} today={today} index={i} onEdit={() => onEdit(c.sub.id)} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}

function EmptyCard({ title, text, icon, actions }: { title: string; text: string; icon?: boolean; actions?: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97, filter: 'blur(6px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} className="rounded-[22px] bg-fill px-6 py-8 text-center">
      {icon && (
        <motion.span initial={{ scale: 0.4, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', delay: 0.1, stiffness: 320, damping: 14 }} className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-ink text-bg">
          <CalendarCheck2 size={22} />
        </motion.span>
      )}
      <p className="text-[17px] font-semibold tracking-[-0.01em]">{title}</p>
      <p className="mx-auto mt-1 max-w-[300px] text-[14px] text-ink-2">{text}</p>
      {actions}
    </motion.div>
  );
}
