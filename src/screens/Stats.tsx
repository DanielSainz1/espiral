import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { CATEGORY_LABEL } from '../data/catalog';
import { capitalize, MONTHS, MONTHS_SHORT } from '../lib/dates';
import { formatCents } from '../lib/money';
import { computeStats } from '../lib/stats';
import type { Category } from '../lib/types';
import { useStore } from '../state/store';
import { AnimatedAmount } from '../components/AnimatedAmount';
import { SubIcon } from '../components/ServiceIcon';
import { SectionTitle } from '../components/controls';
import { ScreenHeader } from './ScreenHeader';

export const CATEGORY_COLOR: Record<Category, string> = {
  video: '#C9432F', musica: '#2F8F8A', nube: '#3A6FD8', ia: '#D98A3A', software: '#6B5BD2', juegos: '#4E9A5B', deporte: '#B0508F', finanzas: '#3A3F47', otros: '#8A847C',
};

const card = 'paper rounded-[24px] p-5';
const rise = (i: number) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } } });

export function Stats({ onBack }: { onBack(): void }) {
  const store = useStore();
  const { today } = store;
  const st = useMemo(() => computeStats(store.data.subscriptions, today), [store.data.subscriptions, today]);
  const [sel, setSel] = useState(0);
  const [cat, setCat] = useState<Category | null>(null);
  const max = Math.max(1, ...st.forecast.map((f) => f.cents));
  const f = st.forecast[sel];
  const topMax = st.mostExpensive[0]?.monthlyCents ?? 1;

  return (
    <div className="safe-top safe-x mx-auto w-full max-w-[760px] pb-32">
      <ScreenHeader title="Estadísticas" onBack={onBack} />
      <motion.section {...rise(0)} className="flex flex-col items-center px-1 pt-3 text-center">
        <p className="text-[15px] font-medium text-ink-2">Gasto medio al mes</p>
        <p className="text-[46px] font-bold leading-[1.05] tracking-[-0.045em]">
          <AnimatedAmount cents={st.averageMonthlyCents} split restClassName="text-[0.56em] font-semibold" />
        </p>
        <p className="mt-1 text-[14.5px] text-ink-2">Incluye la parte proporcional de los pagos anuales</p>
      </motion.section>

      {st.activeCount === 0 ? (
        <motion.div {...rise(1)} className={`${card} mt-8 text-center`}>
          <p className="text-[16px] font-semibold">Sin datos todavía</p>
          <p className="mt-1 text-[14px] text-ink-2">Añade suscripciones activas para ver tus estadísticas.</p>
        </motion.div>
      ) : (
        <>
          <motion.div {...rise(1)} className="mt-7 grid grid-cols-3 gap-2.5">
            <Figure label="Recurrente mensual" value={formatCents(st.monthlyRecurringCents)} />
            <Figure label="Estimado anual" value={formatCents(st.yearlyEstimateCents)} />
            <Figure label="Activas" value={String(st.activeCount)} note={st.pausedCount ? `${st.pausedCount} en pausa` : undefined} />
          </motion.div>

          <motion.section {...rise(2)} className={`${card} mt-6`} aria-label="Previsión de los próximos doce meses">
            <SectionTitle>Próximos 12 meses</SectionTitle>
            <div className="mb-4 px-1" aria-live="polite">
              <p className="text-[14px] text-ink-2">{capitalize(MONTHS[f.ym.m])} {f.ym.y} · {f.count} {f.count === 1 ? 'cargo' : 'cargos'}</p>
              <p className="text-[26px] font-bold tracking-[-0.03em] tnum">{formatCents(f.cents)}</p>
            </div>
            <div className="flex h-[150px] items-end gap-[5px]">
              {st.forecast.map((x, i) => (
                <button
                  key={`${x.ym.y}-${x.ym.m}`}
                  type="button"
                  onClick={() => setSel(i)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setSel(i)}
                  aria-label={`${capitalize(MONTHS[x.ym.m])} ${x.ym.y}: ${formatCents(x.cents)}`}
                  aria-pressed={sel === i}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <motion.span
                    className="w-full max-w-[30px] rounded-[7px]"
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(3, (x.cents / max) * 100)}%` }}
                    transition={{ delay: 0.15 + i * 0.03, type: 'spring', stiffness: 200, damping: 24 }}
                    style={{ background: sel === i ? 'var(--accent)' : 'var(--fill-2)' }}
                  />
                  <span className={`text-[10.5px] font-semibold ${sel === i ? 'text-ink' : 'text-ink-3'}`}>{MONTHS_SHORT[x.ym.m].charAt(0).toUpperCase()}</span>
                </button>
              ))}
            </div>
          </motion.section>

          <motion.section {...rise(3)} className={`${card} mt-4`} aria-label="Distribución del gasto">
            <SectionTitle>Distribución mensual</SectionTitle>
            <div className="flex h-3.5 overflow-hidden rounded-full" aria-hidden>
              {st.byCategory.map((c) => (
                <motion.span
                  key={c.category}
                  initial={{ width: 0 }}
                  animate={{ width: `${c.share * 100}%`, opacity: cat && cat !== c.category ? 0.25 : 1 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 26 }}
                  style={{ background: CATEGORY_COLOR[c.category] }}
                  className="h-full border-r-2 border-paper last:border-0"
                />
              ))}
            </div>
            <ul className="mt-3">
              {st.byCategory.map((c) => (
                <li key={c.category}>
                  <button type="button" onClick={() => setCat((p) => (p === c.category ? null : c.category))} aria-pressed={cat === c.category} className={`flex w-full items-center gap-3 rounded-xl px-1 py-2 text-left transition ${cat && cat !== c.category ? 'opacity-45' : ''}`}>
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY_COLOR[c.category] }} />
                    <span className="flex-1 text-[15px] font-medium">{CATEGORY_LABEL[c.category]}</span>
                    <span className="text-[14px] text-ink-2 tnum">{Math.round(c.share * 100)} %</span>
                    <span className="w-[86px] text-right text-[15px] font-semibold tnum">{formatCents(Math.round(c.monthlyCents))}</span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.section>

          <motion.section {...rise(4)} className={`${card} mt-4`} aria-label="Suscripciones más caras">
            <SectionTitle>Más caras · al mes</SectionTitle>
            <ul>
              {st.mostExpensive.map(({ sub, monthlyCents }, i) => (
                <li key={sub.id} className="flex items-center gap-3 py-2">
                  <SubIcon sub={sub} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{sub.name}</span>
                      <span className="text-[15px] font-semibold tnum">{formatCents(Math.round(monthlyCents))}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-fill">
                      <motion.div className="h-full rounded-full" style={{ background: sub.color }} initial={{ width: 0 }} animate={{ width: `${(monthlyCents / topMax) * 100}%` }} transition={{ delay: 0.25 + i * 0.05, type: 'spring', stiffness: 150, damping: 24 }} />
                    </div>
                    {sub.cycle === 'yearly' && <p className="mt-1 text-[12.5px] text-ink-3 tnum">{formatCents(sub.amountCents)} al año</p>}
                  </div>
                </li>
              ))}
            </ul>
          </motion.section>
        </>
      )}
    </div>
  );
}

function Figure({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="paper min-w-0 rounded-[18px] px-3 py-3.5">
      <p className="text-[12px] font-medium leading-tight text-ink-2">{label}</p>
      <p className="mt-1.5 truncate text-[17px] font-bold tracking-[-0.02em] tnum min-[400px]:text-[19px]">{value}</p>
      {note && <p className="text-[11.5px] text-ink-3">{note}</p>}
    </div>
  );
}
