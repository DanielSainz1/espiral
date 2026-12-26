import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { memo, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { addMonths, capitalize, compareYM, compareYMD, daysInMonth, formatLongDate, MONTHS, weekdayMon, type YM, type YMD } from '../lib/dates';
import { chargesByDay, chargesForMonth, sumCents, type Charge } from '../lib/schedule';
import { formatCents } from '../lib/money';
import { haptic } from '../lib/haptics';
import type { Subscription } from '../lib/types';
import { useElementWidth } from '../lib/useSize';
import { SubIcon } from './ServiceIcon';

interface Props {
  ym: YM;
  today: YMD;
  subs: Subscription[];
  onMonthChange(delta: number): void;
  onToday(): void;
  onOpenPicker(): void;
  onDay(date: YMD): void;
}

const WEEKDAYS_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const BAND = 46;
const EASE = [0.5, 0, 0.12, 1] as const;

type Flip = { from: YM; to: YM; dir: 1 | -1 };

/** Chrome coil sitting on the top edge of the block. */
function Coil({ gid }: { gid: string }) {
  return (
    <svg width="8" height="22" viewBox="0 0 8 22" className="block" aria-hidden>
      <rect x="1" y="0.5" width="6" height="21" rx="3" fill={`url(#${gid})`} />
      <rect x="2.2" y="2" width="1.3" height="17" rx="0.65" fill="rgba(255,255,255,0.75)" />
    </svg>
  );
}

export const SpiralCalendar = memo(function SpiralCalendar({ ym, today, subs, onMonthChange, onToday, onOpenPicker, onDay }: Props) {
  const [wrapRef, width] = useElementWidth<HTMLDivElement>();
  const gid = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const coils = Math.max(8, Math.min(18, Math.round((width - 40) / 26)));

  const [flip, setFlip] = useState<Flip | null>(null);
  const [shown, setShown] = useState<YM>(ym);
  const base = useRef<YM>(ym);
  const p = useMotionValue(0);
  const dirRef = useRef<1 | -1>(1);
  const hRef = useRef(360);
  const sizer = useRef<HTMLDivElement>(null);
  const topLayer = useRef<HTMLDivElement>(null);
  const topH = useRef(360);
  const skip = useRef(false);
  const drag = useRef<{ dir: 1 | -1; progress: number } | null>(null);

  useLayoutEffect(() => {
    const bottom = sizer.current?.offsetHeight ?? 360;
    topH.current = topLayer.current?.offsetHeight ?? bottom;
    hRef.current = Math.max(bottom, topH.current);
  });

  // Animate whenever the month changes from outside (arrows, picker, "Hoy", keyboard).
  useEffect(() => {
    if (compareYM(ym, base.current) === 0) {
      if (skip.current) {
        skip.current = false;
        setShown(ym);
        setFlip(null);
        p.set(0);
      }
      return;
    }
    const from = base.current;
    base.current = ym;
    const dir: 1 | -1 = compareYM(ym, from) > 0 ? 1 : -1;
    dirRef.current = dir;
    if (reduce) {
      setShown(ym);
      setFlip(null);
      return;
    }
    setFlip({ from, to: ym, dir });
    p.set(0);
    const ctrl = animate(p, 1, {
      duration: 0.72,
      ease: EASE,
      onComplete: () => {
        setShown(ym);
        setFlip(null);
        p.set(0);
      },
    });
    return () => ctrl.stop();
  }, [ym, p, reduce]);

  /** Position of the rolling edge, in px from the top of the page. */
  const roll = useTransform(p, (v) => {
    const h = hRef.current;
    if (dirRef.current === 1) return v < 0.86 ? h * (1 - v / 0.86) : -BAND * ((v - 0.86) / 0.14);
    return v < 0.14 ? -BAND + BAND * (v / 0.14) : h * ((v - 0.14) / 0.86);
  });
  const clip = useTransform(roll, (r) => `inset(0px 0px ${Math.max(0, topH.current - Math.max(0, r))}px 0px)`);
  const bandY = useTransform(roll, (r) => r - BAND / 2);
  const bandOpacity = useTransform(p, (v) => (dirRef.current === 1 ? (v < 0.04 ? v / 0.04 : v > 0.9 ? Math.max(0, (1 - v) / 0.1) : 1) : v < 0.1 ? v / 0.1 : v > 0.93 ? Math.max(0, (1 - v) / 0.07) : 1));
  const bandScale = useTransform(p, [0, 0.5, 1], [0.7, 1, 1.1]);
  const shade = useTransform(p, (v) => (dirRef.current === 1 ? 0.1 * (1 - v) : 0.1 * v));

  // Finger-driven page curl on horizontal drags.
  const onPan = (_: unknown, info: PanInfo) => {
    const { x, y } = info.offset;
    if (!drag.current) {
      if (flip || Math.abs(x) < 10 || Math.abs(y) > Math.abs(x)) return;
      const dir: 1 | -1 = x < 0 ? 1 : -1;
      dirRef.current = dir;
      drag.current = { dir, progress: 0 };
      setFlip({ from: base.current, to: addMonths(base.current, dir), dir });
      p.set(0);
      haptic(5);
    }
    const signed = drag.current.dir === 1 ? -x : x;
    const progress = Math.max(0, Math.min(1, signed / Math.max(220, width * 0.85)));
    drag.current.progress = progress;
    p.set(progress * 0.88);
  };

  const onPanEnd = (_: unknown, info: PanInfo) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const v = d.dir === 1 ? -info.velocity.x : info.velocity.x;
    const commit = d.progress > 0.28 || v > 450;
    if (commit) {
      haptic(8);
      animate(p, 1, {
        type: 'spring',
        stiffness: 120,
        damping: 22,
        restDelta: 0.002,
        onComplete: () => {
          skip.current = true;
          base.current = addMonths(base.current, d.dir);
          onMonthChange(d.dir);
        },
      });
    } else {
      animate(p, 0, { type: 'spring', stiffness: 260, damping: 30, onComplete: () => setFlip(null) });
    }
  };

  const shownYM = flip ? null : shown;
  const isCurrent = compareYM(ym, today) === 0;
  const pageProps = { today, subs, width, isCurrent, onMonthChange, onToday, onOpenPicker, onDay };

  return (
    <section ref={wrapRef} aria-label="Calendario de renovaciones" className="relative select-none pt-[12px]">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--metal-3)" />
            <stop offset="0.38" stopColor="var(--metal-1)" />
            <stop offset="0.72" stopColor="var(--metal-2)" />
            <stop offset="1" stopColor="var(--metal-3)" />
          </linearGradient>
        </defs>
      </svg>

      {/* The rest of the block, peeking out underneath */}
      <div className="paper absolute inset-x-[7px] bottom-[-8px] top-[30px] rounded-[22px] opacity-60" aria-hidden />
      <div className="paper absolute inset-x-[3.5px] bottom-[-4px] top-[22px] rounded-[22px] opacity-90" aria-hidden />

      <motion.div className="relative" onPan={onPan} onPanEnd={onPanEnd} style={{ touchAction: 'pan-y' }}>
        {shownYM && (
          <div ref={sizer}>
            <MonthPage ym={shownYM} {...pageProps} />
          </div>
        )}
        {flip && (
          <>
            <div ref={sizer} className="relative">
              <MonthPage ym={flip.dir === 1 ? flip.to : flip.from} {...pageProps} inert />
              <motion.div className="pointer-events-none absolute inset-0 rounded-[22px] bg-black" style={{ opacity: shade }} aria-hidden />
            </div>
            <motion.div ref={topLayer} className="pointer-events-none absolute inset-x-0 top-0" style={{ clipPath: clip, WebkitClipPath: clip }}>
              <MonthPage ym={flip.dir === 1 ? flip.from : flip.to} {...pageProps} inert />
            </motion.div>
            <motion.div
              className="pointer-events-none absolute -inset-x-[3px] top-0 z-10 rounded-[16px]"
              style={{
                height: BAND,
                y: bandY,
                opacity: bandOpacity,
                scaleY: bandScale,
                background:
                  flip.dir === 1
                    ? 'linear-gradient(180deg, var(--curl-1) 0%, var(--curl-1) 28%, var(--curl-2) 64%, var(--curl-3) 100%)'
                    : 'linear-gradient(0deg, var(--curl-1) 0%, var(--curl-1) 28%, var(--curl-2) 64%, var(--curl-3) 100%)',
                boxShadow: flip.dir === 1 ? '0 16px 22px -10px rgba(0,0,0,0.32), 0 1px 0 rgba(255,255,255,0.6) inset' : '0 -14px 22px -10px rgba(0,0,0,0.22)',
              }}
              aria-hidden
            />
          </>
        )}
      </motion.div>

      {/* Static binding */}
      <div className="pointer-events-none absolute inset-x-6 top-0 z-20 flex justify-between" aria-hidden>
        {Array.from({ length: coils }, (_, i) => (
          <Coil key={i} gid={gid} />
        ))}
      </div>
    </section>
  );
});

interface PageProps {
  ym: YM;
  today: YMD;
  subs: Subscription[];
  width: number;
  isCurrent: boolean;
  inert?: boolean;
  onMonthChange(delta: number): void;
  onToday(): void;
  onOpenPicker(): void;
  onDay(date: YMD): void;
}

function MonthPage({ ym, today, subs, width, isCurrent, inert, onMonthChange, onToday, onOpenPicker, onDay }: PageProps) {
  const byDay = useMemo(() => chargesByDay(chargesForMonth(subs, ym)), [subs, ym]);
  const total = daysInMonth(ym.y, ym.m);
  const lead = weekdayMon({ y: ym.y, m: ym.m, d: 1 });
  const prev = addMonths(ym, -1);
  const prevDays = daysInMonth(prev.y, prev.m);
  const cells: { d: number; inMonth: boolean }[] = [];
  for (let i = lead - 1; i >= 0; i--) cells.push({ d: prevDays - i, inMonth: false });
  for (let d = 1; d <= total; d++) cells.push({ d, inMonth: true });
  for (let d = 1; cells.length % 7 !== 0; d++) cells.push({ d, inMonth: false });

  const cellW = width ? (width - 28) / 7 : 46;
  const icon = Math.round(Math.max(24, Math.min(36, cellW * 0.64)));

  return (
    <div className="paper rounded-[22px] px-3.5 pb-3 pt-6" {...(inert ? { inert: true, 'aria-hidden': true } : {})}>
      <header className="mb-2 flex items-center gap-1 pl-1.5">
        <button type="button" onClick={onOpenPicker} className="min-w-0 truncate rounded-lg text-left text-[19px] tracking-[-0.02em]" aria-label={`${capitalize(MONTHS[ym.m])} de ${ym.y}. Elegir mes y año`}>
          <span className="font-bold">{capitalize(MONTHS[ym.m])}</span> <span className="font-medium text-ink-3">{ym.y}</span>
        </button>
        <div className="ml-auto flex shrink-0 items-center">
          <AnimatePresence initial={false}>
            {!isCurrent && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.8, filter: 'blur(4px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.8, filter: 'blur(4px)' }}
                whileTap={{ scale: 0.9 }}
                onClick={onToday}
                aria-label="Volver al mes actual"
                className="mr-1 rounded-full bg-fill px-2.5 py-1 text-[12.5px] font-semibold"
              >
                Hoy
              </motion.button>
            )}
          </AnimatePresence>
          <NavButton label="Mes anterior" onClick={() => onMonthChange(-1)}><ChevronLeft size={19} strokeWidth={2.2} /></NavButton>
          <NavButton label="Mes siguiente" onClick={() => onMonthChange(1)}><ChevronRight size={19} strokeWidth={2.2} /></NavButton>
        </div>
      </header>

      <div className="grid grid-cols-7 pb-1" aria-hidden>
        {WEEKDAYS_SHORT.map((w) => (
          <span key={w} className="text-center text-[12px] font-medium text-ink-2">{w}</span>
        ))}
      </div>

      <div className="grid grid-cols-7" role="grid" aria-label={`${capitalize(MONTHS[ym.m])} ${ym.y}`}>
        {cells.map((c, i) => {
          if (!c.inMonth) {
            return <span key={`o${i}`} className="grid h-[46px] place-items-center text-[16px] text-ink-3 tnum sm:h-[52px]" aria-hidden>{c.d}</span>;
          }
          const date: YMD = { y: ym.y, m: ym.m, d: c.d };
          const cmp = compareYMD(date, today);
          return <DayCell key={c.d} date={date} list={byDay.get(c.d) ?? []} isToday={cmp === 0} isPast={cmp < 0} icon={icon} onDay={onDay} />;
        })}
      </div>
    </div>
  );
}

function NavButton({ label, onClick, children }: { label: string; onClick(): void; children: React.ReactNode }) {
  return (
    <motion.button type="button" whileTap={{ scale: 0.82 }} onClick={onClick} aria-label={label} className="grid h-9 w-9 place-items-center rounded-full text-ink-2 transition-colors hover:bg-fill hover:text-ink">
      {children}
    </motion.button>
  );
}

/** Deterministic playful tilt per subscription (-7°…7°). */
function tilt(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return ((Math.abs(h) % 15) - 7) * 1;
}

interface CellProps {
  date: YMD;
  list: Charge[];
  isToday: boolean;
  isPast: boolean;
  icon: number;
  onDay(date: YMD): void;
}

const DayCell = memo(function DayCell({ date, list, isToday, isPast, icon, onDay }: CellProps) {
  const has = list.length > 0;
  const label = `${formatLongDate(date)}${isToday ? ', hoy' : ''}. ${has ? `${list.length === 1 ? '1 renovación' : `${list.length} renovaciones`}${isPast ? ' prevista ya pasada' : ''}: ${list.map((c) => c.sub.name).join(', ')}. Total ${formatCents(sumCents(list))}` : 'Sin renovaciones'}`;
  const first = list[0];
  const second = list[1];
  const extra = list.length - 2;

  return (
    <motion.button
      type="button"
      role="gridcell"
      onClick={() => onDay(date)}
      whileTap={{ scale: 0.86 }}
      transition={{ type: 'spring', stiffness: 600, damping: 28 }}
      aria-label={label}
      className="group relative grid h-[46px] place-items-center rounded-[12px] sm:h-[52px]"
    >
      {!has ? (
        <span className={`grid h-[32px] w-[32px] place-items-center rounded-full text-[16px] tnum ${isToday ? 'bg-ink font-semibold text-bg' : isPast ? 'text-ink-2' : 'text-ink'}`}>{date.d}</span>
      ) : (
        <span className="relative" style={{ width: icon, height: icon }}>
          {second && (
            <span className="absolute inset-0" style={{ transform: `translate(${icon * 0.2}px, ${-icon * 0.14}px) rotate(${tilt(second.sub.id) + 6}deg) scale(0.86)` }}>
              <SubIcon sub={second.sub} size={icon} className="shadow-[0_2px_6px_rgba(0,0,0,0.18)]" />
            </span>
          )}
          <span
            className={`absolute inset-0 transition-transform duration-300 ease-out [transform:rotate(var(--tilt))] group-hover:[transform:rotate(0deg)_scale(1.1)]`}
            style={{ '--tilt': `${tilt(first.sub.id)}deg` } as React.CSSProperties}
          >
            <SubIcon sub={first.sub} size={icon} className="shadow-[0_2px_8px_rgba(0,0,0,0.2)]" />
          </span>
          <span
            className={`absolute -bottom-[5px] -right-[7px] flex h-[16px] min-w-[16px] items-center justify-center gap-[1px] rounded-full px-[4px] text-[9.5px] font-bold leading-none tnum ${isToday ? 'bg-ink text-bg' : 'text-ink'}`}
            style={isToday ? undefined : { background: 'var(--badge)', boxShadow: '0 1px 3px rgba(0,0,0,0.22)' }}
          >
            {isPast && <Check size={8} strokeWidth={4} className="text-ok" />}
            {date.d}
          </span>
          {extra > 0 && (
            <span className="absolute -right-[8px] -top-[6px] grid h-[15px] min-w-[15px] place-items-center rounded-full bg-ink px-[3px] text-[9px] font-bold leading-none text-bg tnum" style={{ boxShadow: '0 0 0 1.5px var(--paper)' }}>
              +{extra}
            </span>
          )}
        </span>
      )}
    </motion.button>
  );
});
