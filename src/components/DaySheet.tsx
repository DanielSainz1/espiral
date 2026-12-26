import { CalendarPlus, Pencil } from 'lucide-react';
import { formatLongDate, type YMD } from '../lib/dates';
import { formatCents } from '../lib/money';
import { sumCents, type Charge } from '../lib/schedule';
import { useUI } from '../state/ui';
import { Sheet } from './Sheet';
import { SubIcon } from './ServiceIcon';
import { PrimaryButton } from './controls';

export function DaySheet({ date, charges, today }: { date: YMD | null; charges: Charge[]; today: YMD }) {
  const ui = useUI();
  const list = date ? charges.filter((c) => c.date.y === date.y && c.date.m === date.m && c.date.d === date.d) : [];
  const total = sumCents(list);
  return (
    <Sheet
      open={!!date}
      onClose={ui.closeDay}
      title={date ? formatLongDate(date, today.y) : ''}
      footer={
        list.length > 0 ? (
          <div className="flex items-baseline justify-between pb-1">
            <span className="text-[15px] font-medium text-ink-2">Total del día</span>
            <span className="text-[24px] font-bold tracking-[-0.02em] tnum">{formatCents(total)}</span>
          </div>
        ) : undefined
      }
    >
      {list.length > 0 ? (
        <ul className="pt-1">
          {list.map((c) => (
            <li key={c.sub.id} className="flex items-center gap-3.5 py-2.5">
              <SubIcon sub={c.sub} size={44} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[16px] font-semibold">{c.sub.name}</p>
                <p className="text-[14px] text-ink-2">{c.sub.cycle === 'yearly' ? 'Renovación anual' : 'Renovación mensual'}{c.sub.day !== c.date.d ? ` · día ${c.sub.day} ajustado` : ''}</p>
              </div>
              <span className="text-[16px] font-semibold tnum">{formatCents(c.amountCents)}</span>
              <button
                type="button"
                onClick={() => ui.openForm({ mode: 'edit', id: c.sub.id })}
                aria-label={`Editar ${c.sub.name}`}
                className="grid h-9 w-9 place-items-center rounded-full bg-fill text-ink-2 transition active:scale-90"
              >
                <Pencil size={15} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-6 text-center">
          <p className="text-[16px] font-semibold">Sin renovaciones este día</p>
          <p className="mt-1 text-[14px] text-ink-2">Puedes programar una suscripción para que se renueve aquí.</p>
          <div className="mx-auto mt-5 max-w-[280px]">
            <PrimaryButton tone="soft" onClick={() => date && ui.openForm({ mode: 'new', day: date.d, month: date.m })}>
              <CalendarPlus size={18} /> Añadir el día {date?.d}
            </PrimaryButton>
          </div>
        </div>
      )}
    </Sheet>
  );
}
