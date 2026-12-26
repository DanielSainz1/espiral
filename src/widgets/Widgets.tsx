import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { capitalize, daysInMonth, formatDayMonth, MONTHS, relativeDay, WEEKDAY_INITIALS, weekdayMon, type YMD } from '../lib/dates';
import { formatCents } from '../lib/money';
import { chargesByDay, nextCharges, summarizeMonth } from '../lib/schedule';
import type { Subscription, WidgetStyle } from '../lib/types';
import { AnimatedAmount } from '../components/AnimatedAmount';
import { SubIcon } from '../components/ServiceIcon';

export type WidgetSize = 'small' | 'medium' | 'large';

interface Props {
  size: WidgetSize;
  subs: Subscription[];
  today: YMD;
  styleName: WidgetStyle;
  onOpen(): void;
}

const ASPECT: Record<WidgetSize, string> = { small: '1 / 1', medium: '2.12 / 1', large: '1 / 1.04' };
export const WIDGET_LABEL: Record<WidgetSize, string> = { small: 'Pequeño · 2×2', medium: 'Mediano · 4×2', large: 'Grande · 4×4' };

function Frame({ size, styleName, onOpen, label, children }: { size: WidgetSize; styleName: WidgetStyle; onOpen(): void; label: string; children: ReactNode }) {
  const wtheme = styleName === 'papel' ? 'light' : styleName === 'grafito' ? 'dark' : undefined;
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      data-wtheme={wtheme}
      aria-label={`${label}. Abrir Espiral`}
      className="paper relative block w-full overflow-hidden rounded-[22px] p-[7%] text-left text-ink"
      style={{ aspectRatio: ASPECT[size], containerType: 'inline-size' }}
    >
      {children}
    </motion.button>
  );
}

function Pending({ cents, big }: { cents: number; big?: boolean }) {
  return (
    <div>
      <p className="text-[clamp(10px,6.5cqi,13px)] font-semibold text-ink-2" style={big ? { fontSize: 'clamp(11px,3.6cqi,14px)' } : undefined}>Queda este mes</p>
      <p className="font-bold leading-none tracking-[-0.04em]" style={{ fontSize: big ? 'clamp(24px,9cqi,38px)' : 'clamp(20px,15cqi,30px)', marginTop: 3 }}>
        <AnimatedAmount cents={cents} split restClassName="text-[0.6em] font-semibold" />
      </p>
    </div>
  );
}

export function Widget({ size, subs, today, styleName, onOpen }: Props) {
  const summary = summarizeMonth(subs, today, today);
  const next = nextCharges(subs, today, 3);
  const label = `Widget ${WIDGET_LABEL[size]}. Queda este mes ${formatCents(summary.headlineCents)}${next[0] ? `. Próximo: ${next[0].sub.name}, ${formatDayMonth(next[0].date, today.y)}, ${formatCents(next[0].amountCents)}` : ''}`;

  if (size === 'small') {
    const n = next[0];
    return (
      <Frame size={size} styleName={styleName} onOpen={onOpen} label={label}>
        <div className="flex h-full flex-col justify-between">
          <Pending cents={summary.headlineCents} />
          {n ? (
            <div className="flex items-center gap-[6%]">
              <SubIcon sub={n.sub} size={30} />
              <div className="min-w-0">
                <p className="truncate font-semibold leading-tight" style={{ fontSize: 'clamp(11px,8cqi,14px)' }}>{n.sub.name}</p>
                <p className="truncate text-ink-2 tnum" style={{ fontSize: 'clamp(10px,7cqi,12.5px)' }}>{relativeDay(today, n.date)} · {formatCents(n.amountCents)}</p>
              </div>
            </div>
          ) : (
            <p className="text-ink-2" style={{ fontSize: 'clamp(10px,7cqi,12.5px)' }}>Sin cargos previstos</p>
          )}
        </div>
      </Frame>
    );
  }

  if (size === 'medium') {
    return (
      <Frame size={size} styleName={styleName} onOpen={onOpen} label={label}>
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-start justify-between">
            <Pending cents={summary.headlineCents} big />
            <span className="font-semibold text-accent" style={{ fontSize: 'clamp(10px,3.4cqi,13px)' }}>{capitalize(MONTHS[today.m])}</span>
          </div>
          <div className="grid grid-cols-3 gap-[3%]">
            {[0, 1, 2].map((i) => {
              const c = next[i];
              return c ? (
                <div key={i} className="min-w-0">
                  <SubIcon sub={c.sub} size={26} />
                  <p className="mt-1 truncate font-semibold tnum" style={{ fontSize: 'clamp(10px,3.6cqi,13.5px)' }}>{formatCents(c.amountCents)}</p>
                  <p className="truncate text-ink-2" style={{ fontSize: 'clamp(9px,3.1cqi,12px)' }}>{relativeDay(today, c.date)}</p>
                </div>
              ) : (
                <div key={i} className="rounded-xl bg-fill" aria-hidden />
              );
            })}
          </div>
        </div>
      </Frame>
    );
  }

  const byDay = chargesByDay(summary.all);
  const lead = weekdayMon({ ...today, d: 1 });
  const total = daysInMonth(today.y, today.m);
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return (
    <Frame size={size} styleName={styleName} onOpen={onOpen} label={label}>
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between">
          <Pending cents={summary.headlineCents} big />
          <span className="font-semibold text-accent" style={{ fontSize: 'clamp(10px,3.4cqi,13px)' }}>{capitalize(MONTHS[today.m])}</span>
        </div>
        <div className="mt-[3%] grid grid-cols-7 text-center" style={{ fontSize: 'clamp(8px,2.7cqi,11px)' }}>
          {WEEKDAY_INITIALS.map((w) => (
            <span key={w} className="font-semibold text-ink-3">{w}</span>
          ))}
          {cells.map((d, i) => {
            if (d === null) return <span key={`e${i}`} />;
            const list = byDay.get(d) ?? [];
            const isToday = d === today.d;
            return (
              <span key={d} className={`relative flex flex-col items-center py-[1.5%] ${d < today.d ? 'opacity-45' : ''}`}>
                <span className={`grid aspect-square w-[62%] place-items-center rounded-full tnum ${isToday ? 'bg-accent font-bold text-accent-ink' : 'font-medium'}`}>{d}</span>
                <span className="mt-[1px] flex h-[4px] gap-[2px]">
                  {list.slice(0, 3).map((c) => (
                    <span key={c.sub.id} className="h-[4px] w-[4px] rounded-full" style={{ background: c.sub.color }} />
                  ))}
                </span>
              </span>
            );
          })}
        </div>
        <div className="mt-auto space-y-[2.2%] border-t border-line pt-[3%]">
          {next.length === 0 && <p className="text-ink-2" style={{ fontSize: 'clamp(10px,3.4cqi,13px)' }}>Sin cargos previstos</p>}
          {next.map((c) => (
            <div key={`${c.sub.id}-${c.date.m}`} className="flex items-center gap-[3%]" style={{ fontSize: 'clamp(10px,3.5cqi,13.5px)' }}>
              <SubIcon sub={c.sub} size={20} />
              <span className="min-w-0 flex-1 truncate font-semibold">{c.sub.name}</span>
              <span className="text-ink-2">{relativeDay(today, c.date)}</span>
              <span className="w-[22%] text-right font-semibold tnum">{formatCents(c.amountCents)}</span>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}
