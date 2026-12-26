import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { capitalize, MONTHS_SHORT, type YM, type YMD } from '../lib/dates';
import { Sheet } from './Sheet';
import { PrimaryButton } from './controls';

export function MonthPicker({ open, onClose, value, today, onPick }: { open: boolean; onClose(): void; value: YM; today: YMD; onPick(ym: YM): void }) {
  const [year, setYear] = useState(value.y);
  useEffect(() => {
    if (open) setYear(value.y);
  }, [open, value.y]);
  return (
    <Sheet open={open} onClose={onClose} title="Ir a un mes">
      <div className="mb-4 flex items-center justify-between rounded-2xl bg-fill p-1">
        <button type="button" onClick={() => setYear((y) => y - 1)} aria-label="Año anterior" className="grid h-10 w-10 place-items-center rounded-xl active:bg-fill-2"><ChevronLeft size={20} /></button>
        <span className="text-[20px] font-bold tracking-[-0.02em] tnum" aria-live="polite">{year}</span>
        <button type="button" onClick={() => setYear((y) => y + 1)} aria-label="Año siguiente" className="grid h-10 w-10 place-items-center rounded-xl active:bg-fill-2"><ChevronRight size={20} /></button>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {MONTHS_SHORT.map((m, i) => {
          const selected = value.y === year && value.m === i;
          const isNow = today.y === year && today.m === i;
          return (
            <button
              key={m}
              type="button"
              onClick={() => onPick({ y: year, m: i })}
              aria-pressed={selected}
              className={`relative h-12 rounded-[14px] text-[15px] font-semibold transition active:scale-95 ${selected ? 'bg-ink text-bg' : 'bg-paper text-ink hover:bg-fill'}`}
              style={selected ? undefined : { boxShadow: 'inset 0 0 0 1px var(--line)' }}
            >
              {capitalize(m)}
              {isNow && <span className={`absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${selected ? 'bg-bg' : 'bg-accent'}`} />}
            </button>
          );
        })}
      </div>
      <div className="mt-5">
        <PrimaryButton tone="soft" onClick={() => onPick({ y: today.y, m: today.m })}>Volver al mes actual</PrimaryButton>
      </div>
    </Sheet>
  );
}
