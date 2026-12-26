import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, Plus } from 'lucide-react';
import { capitalize, MONTHS_SHORT } from '../lib/dates';
import { formatCents } from '../lib/money';
import { monthlyEquivalent } from '../lib/schedule';
import type { Subscription } from '../lib/types';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { Sheet } from './Sheet';
import { SubIcon } from './ServiceIcon';
import { PrimaryButton, SectionTitle } from './controls';

export function describeSchedule(s: Subscription): string {
  return s.cycle === 'monthly' ? `Mensual · día ${s.day}` : `Anual · ${s.day} ${capitalize(MONTHS_SHORT[s.month])}`;
}

export function ManageSheet() {
  const ui = useUI();
  const store = useStore();
  const subs = [...store.data.subscriptions].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  const active = subs.filter((s) => !s.paused);
  const paused = subs.filter((s) => s.paused);
  const monthly = Math.round(active.reduce((a, s) => a + monthlyEquivalent(s), 0));

  const togglePause = (s: Subscription) => {
    store.update(s.id, { paused: !s.paused });
    ui.showToast({ text: s.paused ? `${s.name} reactivada` : `${s.name} en pausa`, actionLabel: 'Deshacer', onAction: () => store.update(s.id, { paused: s.paused }) });
  };

  return (
    <Sheet
      open={ui.sheet === 'manage'}
      onClose={ui.closeSheet}
      title="Suscripciones"
      headerAction={
        <button type="button" onClick={() => ui.openForm({ mode: 'new' })} aria-label="Añadir suscripción" className="grid h-8 w-8 place-items-center rounded-full bg-ink text-bg transition active:scale-90">
          <Plus size={17} strokeWidth={2.6} />
        </button>
      }
      footer={
        subs.length > 0 ? (
          <div className="flex items-baseline justify-between pb-1">
            <span className="text-[14px] text-ink-2">{active.length} activas · equivalente mensual</span>
            <span className="text-[19px] font-bold tnum">{formatCents(monthly)}</span>
          </div>
        ) : undefined
      }
    >
      {subs.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-[16px] font-semibold">Todavía no hay suscripciones</p>
          <p className="mt-1 text-[14px] text-ink-2">Elige un servicio del catálogo y solo tendrás que indicar el importe y el día.</p>
          <div className="mx-auto mt-5 max-w-[260px]">
            <PrimaryButton tone="ink" onClick={() => ui.openForm({ mode: 'new' })}><Plus size={18} /> Añadir la primera</PrimaryButton>
          </div>
        </div>
      ) : (
        <>
          <Group title={`Activas · ${active.length}`} subs={active} onToggle={togglePause} />
          {paused.length > 0 && <Group title={`En pausa · ${paused.length}`} subs={paused} onToggle={togglePause} />}
        </>
      )}
    </Sheet>
  );
}

function Group({ title, subs, onToggle }: { title: string; subs: Subscription[]; onToggle(s: Subscription): void }) {
  const ui = useUI();
  if (!subs.length) return null;
  return (
    <div className="mb-4 mt-2">
      <SectionTitle>{title}</SectionTitle>
      <ul className="-mx-2">
        <AnimatePresence initial={false}>
          {subs.map((s) => (
            <motion.li key={s.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="flex items-center gap-1 rounded-2xl pr-1 hover:bg-fill">
                <button type="button" onClick={() => ui.openForm({ mode: 'edit', id: s.id })} className={`flex min-w-0 flex-1 items-center gap-3 px-2 py-2.5 text-left ${s.paused ? 'opacity-55' : ''}`}>
                  <SubIcon sub={s} size={40} className={s.paused ? 'grayscale' : ''} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] font-semibold">{s.name}</span>
                    <span className="block truncate text-[13.5px] text-ink-2 tnum">{formatCents(s.amountCents)} · {describeSchedule(s)}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggle(s)}
                  aria-label={s.paused ? `Reactivar ${s.name}` : `Pausar ${s.name}`}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-fill text-ink-2 transition active:scale-90"
                >
                  {s.paused ? <Play size={15} /> : <Pause size={15} />}
                </button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
