import { AnimatePresence, motion, type PanInfo, type Variants } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { memo, useId, useMemo } from 'react';
import { capitalize, compareYM, compareYMD, daysInMonth, formatLongDate, MONTHS, WEEKDAY_INITIALS, WEEKDAYS, weekdayMon, type YM, type YMD } from '../lib/dates';
import { chargesByDay, sumCents, type Charge } from '../lib/schedule';
import { formatCents } from '../lib/money';
import { useElementWidth } from '../lib/useSize';
import { SubIcon } from './ServiceIcon';

interface Props {
  ym: YM;
  dir: number;
  today: YMD;
  charges: Charge[];
  onMonthChange(delta: number): void;
  onToday(): void;
  onOpenPicker(): void;
  onDay(date: YMD): void;
}

const flip: Variants = {
  enter: (dir: number) =>
    dir >= 0
      ? { opacity: 0.4, scale: 0.975, y: 4, rotateX: 0, zIndex: 0 }
      : { opacity: 0, rotateX: 78, scale: 1, y: 0, zIndex: 2 },
  center: { opacity: 1, scale: 1, y: 0, rotateX: 0, zIndex: 1, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } },
  exit: (dir: number) =>
    dir >= 0
      ? { opacity: 0, rotateX: 78, zIndex: 2, transition: { duration: 0.36, ease: [0.55, 0, 0.75, 0.3] } }
      : { opacity: 0, scale: 0.975, y: 4, zIndex: 0, transition: { duration: 0.3 } },
};

/** The metal coil: front leg drops into the punched hole, back leg disappears behind the page. */
function Coil({ gid }: { gid: string }) {
  return (
    <svg width="14" height="30" viewBox="0 0 14 30" className="block" aria-hidden>
      <path d="M4.5 23 V7.5 C4.5 2.6 10.5 2.6 10.5 7.5 V15" fill="none" stroke={`url(#${gid})`} strokeWidth="2.7" strokeLinecap="round" />
      <path d="M4 22 V8" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

export const SpiralCalendar = memo(function SpiralCalendar({ ym, dir, today, charges, onMonthChange, onToday, onOpenPicker, onDay }: Props) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const gid = useId().replace(/:/g, '');
  const coils = Math.max(6, Math.min(16, Math.floor((width - 40) / 34)));
  const isCurrent = compareYM(ym, today) === 0;

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const dx = info.offset.x;
    if (Math.abs(dx) > 60 || Math.abs(info.velocity.x) > 450) onMonthChange(dx < 0 ? 1 : -1);
  };

  return (
    <section ref={ref} aria-label="Calendario de renovaciones" className="relative select-none pt-[15px]">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--metal-3)" />
            <stop offset="0.35" stopColor="var(--metal-1)" />
            <stop offset="0.7" stopColor="var(--metal-2)" />
            <stop offset="1" stopColor="var(--metal-3)" />
          </linearGradient>
        </defs>
      </svg>

      {/* Pages underneath: a hint of the rest of the block. */}
      <div className="paper absolute inset-x-[10px] bottom-[-9px] top-[30px] rounded-[24px] opacity-70" aria-hidden />
      <div className="paper absolute inset-x-[5px] bottom-[-4.5px] top-[22px] rounded-[24px] opacity-90" aria-hidden />

      <motion.div
        className="relative"
        style={{ perspective: 1800 }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.18}
        dragSnapToOrigin
        onDragEnd={onDragEnd}
      >
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={`${ym.y}-${ym.m}`}
            custom={dir}
            variants={flip}
            initial="enter"
            animate="center"
            exit="exit"
            className="paper relative rounded-[24px] px-3 pb-3 pt-7 sm:px-5 sm:pb-5"
            style={{ transformOrigin: '50% 0%', backfaceVisibility: 'hidden' }}
          >
            {/* Punched holes */}
            <div className="pointer-events-none absolute inset-x-5 top-[7px] flex justify-between px-[4px]" aria-hidden>
              {Array.from({ length: coils }, (_, i) => (
                <span key={i} className="block h-[7px] w-[9px] rounded-full" style={{ background: 'var(--hole)', boxShadow: 'inset 0 1.5px 1.5px rgba(0,0,0,0.5), 0 0.5px 0 rgba(255,255,255,0.5)' }} />
              ))}
            </div>
            <MonthPage ym={ym} today={today} charges={charges} width={width} isCurrent={isCurrent} onMonthChange={onMonthChange} onToday={onToday} onOpenPicker={onOpenPicker} onDay={onDay} />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Static binding over the pages */}
      <div className="pointer-events-none absolute inset-x-5 top-[-1px] z-10 flex justify-between px-[1.5px]" aria-hidden>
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
  charges: Charge[];
  width: number;
  isCurrent: boolean;
  onMonthChange(delta: number): void;
  onToday(): void;
  onOpenPicker(): void;
  onDay(date: YMD): void;
}

function MonthPage({ ym, today, charges, width, isCurrent, onMonthChange, onToday, onOpenPicker, onDay }: PageProps) {
  const byDay = useMemo(() => chargesByDay(charges), [charges]);
  const total = daysInMonth(ym.y, ym.m);
  const lead = weekdayMon({ y: ym.y, m: ym.m, d: 1 });
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  const cellW = width ? (width - 24) / 7 : 44;
  const icon = Math.round(Math.max(16, Math.min(24, cellW * 0.42)));
  const maxIcons = cellW >= 62 ? 3 : 2;

  return (
    <div>
      <header className="mb-3 flex items-end gap-1 px-1">
        <div className="min-w-0 flex-1">
          <div className="flex h-[22px] items-center gap-2 pl-1">
            <button type="button" onClick={onOpenPicker} tabIndex={-1} aria-hidden className="text-[13px] font-semibold tracking-[0.04em] text-ink-3 tnum">{ym.y}</button>
            <AnimatePresence>
              {!isCurrent && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={onToday}
                  aria-label="Volver al mes actual"
                  className="rounded-full bg-accent-soft px-2.5 py-[3px] text-[12px] font-semibold text-accent"
                >
                  Hoy
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          <button type="button" onClick={onOpenPicker} className="group flex max-w-full items-center gap-1.5 rounded-xl px-1 text-left" aria-label={`${capitalize(MONTHS[ym.m])} de ${ym.y}. Elegir mes y año`}>
            <span className="truncate text-[26px] font-bold leading-tight tracking-[-0.025em] sm:text-[30px]">{capitalize(MONTHS[ym.m])}</span>
            <ChevronDown size={17} className="shrink-0 text-ink-3 transition group-hover:text-ink" />
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 pb-0.5">
          <NavButton label="Mes anterior" onClick={() => onMonthChange(-1)}><ChevronLeft size={20} /></NavButton>
          <NavButton label="Mes siguiente" onClick={() => onMonthChange(1)}><ChevronRight size={20} /></NavButton>
        </div>
      </header>

      <div className="grid grid-cols-7 border-b border-line pb-1.5" aria-hidden>
        {WEEKDAY_INITIALS.map((w, i) => (
          <span key={w} className={`text-center text-[11px] font-semibold tracking-[0.08em] ${i === 6 ? 'text-sunday' : 'text-ink-3'}`}>{w}</span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-y-0.5" role="grid" aria-label={`${capitalize(MONTHS[ym.m])} ${ym.y}`}>
        {cells.map((d, i) => {
          if (d === null) return <span key={`e${i}`} className="h-[54px] sm:h-[64px]" />;
          const date: YMD = { y: ym.y, m: ym.m, d };
          const list = byDay.get(d) ?? [];
          const cmp = compareYMD(date, today);
          return <DayCell key={d} date={date} weekday={i % 7} list={list} isToday={cmp === 0} isPast={cmp < 0} icon={icon} maxIcons={maxIcons} onDay={onDay} />;
        })}
      </div>
    </div>
  );
}

function NavButton({ label, onClick, children }: { label: string; onClick(): void; children: React.ReactNode }) {
  return (
    <motion.button type="button" whileTap={{ scale: 0.86 }} onClick={onClick} aria-label={label} className="grid h-9 w-9 place-items-center rounded-full text-ink-2 transition-colors hover:bg-fill hover:text-ink">
      {children}
    </motion.button>
  );
}

interface CellProps {
  date: YMD;
  weekday: number;
  list: Charge[];
  isToday: boolean;
  isPast: boolean;
  icon: number;
  maxIcons: number;
  onDay(date: YMD): void;
}

const DayCell = memo(function DayCell({ date, weekday, list, isToday, isPast, icon, maxIcons, onDay }: CellProps) {
  const has = list.length > 0;
  const overflow = list.length > maxIcons;
  const visible = overflow ? list.slice(0, maxIcons - 1) : list;
  const extra = list.length - visible.length;
  const label = `${formatLongDate(date)}${isToday ? ', hoy' : ''}. ${has ? `${list.length === 1 ? '1 renovación' : `${list.length} renovaciones`}: ${list.map((c) => c.sub.name).join(', ')}. Total ${formatCents(sumCents(list))}` : 'Sin renovaciones'}`;

  return (
    <motion.button
      type="button"
      role="gridcell"
      onClick={() => onDay(date)}
      whileTap={{ scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 600, damping: 30 }}
      aria-label={label}
      title={WEEKDAYS[weekday]}
      className={`relative flex h-[54px] flex-col items-center rounded-[12px] pt-[5px] transition-colors hover:bg-fill sm:h-[64px] ${isPast ? 'opacity-[0.42]' : ''}`}
    >
      <span
        className={`grid h-[24px] min-w-[24px] place-items-center rounded-full px-1 text-[14px] leading-none tnum sm:h-[27px] sm:min-w-[27px] sm:text-[15px] ${
          isToday ? 'bg-accent font-bold text-accent-ink' : weekday === 6 ? 'font-medium text-sunday' : 'font-medium'
        }`}
        style={isToday ? { boxShadow: '0 2px 6px -1px var(--accent-soft), 0 0 0 3px var(--accent-soft)' } : undefined}
      >
        {date.d}
      </span>
      {has && (
        <span className={`mt-[4px] flex items-center ${isPast ? 'grayscale-[0.6]' : ''}`}>
          {visible.map((c, idx) => (
            <SubIcon key={c.sub.id} sub={c.sub} size={icon} ring className={idx > 0 ? '-ml-[6px]' : ''} />
          ))}
          {extra > 0 && (
            <span
              className="-ml-[5px] grid place-items-center rounded-full bg-ink text-[10px] font-bold leading-none text-bg tnum"
              style={{ height: icon * 0.8, minWidth: icon * 0.8, padding: '0 3px', boxShadow: '0 0 0 1.5px var(--paper)' }}
            >
              +{extra}
            </span>
          )}
        </span>
      )}
    </motion.button>
  );
});
