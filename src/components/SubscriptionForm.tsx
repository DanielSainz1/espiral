import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, Pause, Play, Search, Sparkles, Trash2 } from 'lucide-react';
import { useMemo, useRef, useState, type FormEvent } from 'react';
import { CATALOG, CATEGORY_LABEL, PALETTE, recognizeService, searchServices, SERVICE_BY_ID, type Service } from '../data/catalog';
import { capitalize, MONTHS, MONTHS_SHORT } from '../lib/dates';
import { centsToInput, formatCents, parseEuroToCents } from '../lib/money';
import type { Category, Cycle, Subscription } from '../lib/types';
import { useStore } from '../state/store';
import { useUI, type FormTarget } from '../state/ui';
import { Sheet } from './Sheet';
import { ServiceIcon } from './ServiceIcon';
import { PrimaryButton, Segmented } from './controls';

export function SubscriptionFormSheet() {
  const ui = useUI();
  const store = useStore();
  const target = ui.form;
  const editing = target?.mode === 'edit' ? store.data.subscriptions.find((s) => s.id === target.id) : undefined;
  const key = target ? (target.mode === 'edit' ? target.id : `new-${target.day ?? ''}-${target.month ?? ''}`) : 'closed';
  const open = !!target && (target.mode === 'new' || !!editing);
  return (
    <Sheet open={open} onClose={ui.closeForm} title={editing ? 'Editar suscripción' : 'Nueva suscripción'}>
      {open && <FormBody key={key} target={target!} editing={editing} />}
    </Sheet>
  );
}

interface Draft {
  name: string;
  serviceId?: string;
  amount: string;
  cycle: Cycle;
  day: number;
  month: number;
  useLogo: boolean;
  color: string;
  category: Category;
}

function FormBody({ target, editing }: { target: FormTarget; editing?: Subscription }) {
  const store = useStore();
  const ui = useUI();
  const { today } = store;
  const [step, setStep] = useState<'pick' | 'details'>(editing ? 'details' : 'pick');
  const [query, setQuery] = useState('');
  const [errors, setErrors] = useState<{ name?: string; amount?: string }>({});
  const amountRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [d, setD] = useState<Draft>(() =>
    editing
      ? { name: editing.name, serviceId: editing.serviceId, amount: centsToInput(editing.amountCents), cycle: editing.cycle, day: editing.day, month: editing.month, useLogo: editing.useLogo, color: editing.color, category: editing.category }
      : { name: '', amount: '', cycle: 'monthly', day: target.mode === 'new' && target.day ? target.day : today.d, month: target.mode === 'new' && target.month !== undefined ? target.month : today.m, useLogo: true, color: PALETTE[5], category: 'otros' },
  );
  const set = (patch: Partial<Draft>) => setD((p) => ({ ...p, ...patch }));
  const service = d.serviceId ? SERVICE_BY_ID.get(d.serviceId) : undefined;
  const recognized = useMemo(() => recognizeService(d.name), [d.name]);
  const results = useMemo(() => searchServices(query), [query]);

  const applyService = (s: Service) => {
    set({ name: s.name, serviceId: s.id, color: s.color, category: s.category, useLogo: true });
    setStep('details');
    setErrors({});
    window.setTimeout(() => amountRef.current?.focus(), 320);
  };

  const custom = () => {
    const rec = recognizeService(query);
    if (rec) return applyService(rec);
    set({ name: query.trim(), serviceId: undefined, useLogo: false });
    setStep('details');
    window.setTimeout(() => (query.trim() ? amountRef.current : nameRef.current)?.focus(), 320);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const name = d.name.trim();
    const cents = parseEuroToCents(d.amount);
    const errs: typeof errors = {};
    if (!name) errs.name = 'Escribe el nombre del servicio.';
    if (cents === null) errs.amount = d.amount.trim() ? 'Introduce un importe válido, por ejemplo 9,99.' : 'Introduce el importe.';
    setErrors(errs);
    if (errs.name) return nameRef.current?.focus();
    if (errs.amount) return amountRef.current?.focus();
    const payload = { name: name.slice(0, 40), amountCents: cents!, cycle: d.cycle, day: d.day, month: d.month, serviceId: d.serviceId, useLogo: d.useLogo && !!d.serviceId, color: d.color, category: d.category };
    if (editing) {
      store.update(editing.id, { ...payload, demo: undefined });
      ui.showToast({ text: 'Cambios guardados' });
    } else {
      store.add({ ...payload, paused: false });
      ui.showToast({ text: `${name} añadida · ${formatCents(cents!)}` });
    }
    ui.closeForm();
  };

  const remove = () => {
    if (!editing) return;
    const removed = store.remove(editing.id);
    ui.closeForm();
    if (removed) ui.showToast({ text: `${removed.name} eliminada`, actionLabel: 'Deshacer', onAction: () => store.restore(removed) });
  };

  const togglePause = () => {
    if (!editing) return;
    store.update(editing.id, { paused: !editing.paused });
    ui.showToast({ text: editing.paused ? `${editing.name} reactivada` : `${editing.name} en pausa · no se contarán sus cargos` });
    ui.closeForm();
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {step === 'pick' ? (
        <motion.div key="pick" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
          <label className="relative block">
            <span className="sr-only">Buscar un servicio</span>
            <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (results.length === 1) applyService(results[0]);
                  else custom();
                }
              }}
              placeholder="Busca un servicio o escribe un nombre"
              className="h-12 w-full rounded-[14px] bg-fill pl-10 pr-3 text-[16px] outline-none placeholder:text-ink-3 focus:ring-2 focus:ring-accent/40"
              autoComplete="off"
              enterKeyHint="next"
            />
          </label>

          {query.trim() && (
            <button type="button" onClick={custom} className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-paper p-3 text-left active:scale-[0.99]" style={{ boxShadow: 'inset 0 0 0 1px var(--line)' }}>
              <ServiceIcon name={query} color={d.color} useLogo={false} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold">Añadir «{query.trim()}»</span>
                <span className="block text-[13px] text-ink-2">Suscripción personalizada</span>
              </span>
            </button>
          )}

          <p className="mb-2 mt-5 px-1 text-[13px] font-semibold uppercase tracking-[0.06em] text-ink-3">{query.trim() ? 'Coincidencias' : 'Servicios habituales'}</p>
          {results.length === 0 ? (
            <p className="px-1 py-4 text-[14px] text-ink-2">No hay servicios con ese nombre en el catálogo. Puedes añadirlo como personalizado.</p>
          ) : (
            <ul className="grid grid-cols-4 gap-x-2 gap-y-4 pb-2 min-[400px]:grid-cols-5">
              {results.map((s, i) => (
                <motion.li key={s.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 20) * 0.012 } }}>
                  <button type="button" onClick={() => applyService(s)} className="flex w-full flex-col items-center gap-1.5 rounded-2xl py-1 transition active:scale-90">
                    <ServiceIcon serviceId={s.id} name={s.name} color={s.color} size={52} />
                    <span className="line-clamp-2 w-full text-center text-[11.5px] font-medium leading-tight text-ink-2">{s.name}</span>
                  </button>
                </motion.li>
              ))}
            </ul>
          )}
          <p className="px-1 pb-2 pt-3 text-[12px] text-ink-3">Los logotipos pertenecen a sus respectivas marcas. {CATALOG.length} servicios disponibles.</p>
        </motion.div>
      ) : (
        <motion.form key="details" onSubmit={submit} noValidate initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.2 }}>
          {!editing && (
            <button type="button" onClick={() => setStep('pick')} className="-ml-1 mb-2 flex items-center gap-0.5 text-[15px] font-medium text-accent">
              <ChevronLeft size={18} /> Catálogo
            </button>
          )}

          <div className="mb-5 flex items-center gap-4">
            <ServiceIcon serviceId={d.serviceId} name={d.name || '?'} color={d.color} useLogo={d.useLogo} size={60} />
            <div className="min-w-0 flex-1">
              <label htmlFor="f-name" className="text-[13px] font-medium text-ink-2">Nombre del servicio</label>
              <input
                id="f-name"
                ref={nameRef}
                value={d.name}
                maxLength={40}
                onChange={(e) => {
                  set({ name: e.target.value });
                  if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
                }}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'e-name' : undefined}
                placeholder="Por ejemplo, Gimnasio"
                className="mt-0.5 h-11 w-full border-b border-line-strong bg-transparent text-[20px] font-semibold tracking-[-0.01em] outline-none placeholder:font-normal placeholder:text-ink-3 focus:border-accent"
                autoComplete="off"
              />
              {errors.name && <p id="e-name" className="mt-1 text-[13px] text-accent">{errors.name}</p>}
            </div>
          </div>

          {recognized && recognized.id !== d.serviceId && (
            <button type="button" onClick={() => applyService(recognized)} className="mb-4 flex w-full items-center gap-2.5 rounded-2xl bg-accent-soft p-2.5 text-left text-[14px] font-medium text-accent">
              <Sparkles size={16} className="shrink-0" />
              <span className="flex-1">Parece {recognized.name}. ¿Usar su logotipo y color?</span>
              <ServiceIcon serviceId={recognized.id} name={recognized.name} color={recognized.color} size={28} />
            </button>
          )}

          <Field label="Importe" htmlFor="f-amount" error={errors.amount}>
            <div className="relative">
              <input
                id="f-amount"
                ref={amountRef}
                value={d.amount}
                onChange={(e) => {
                  set({ amount: e.target.value });
                  if (errors.amount) setErrors((x) => ({ ...x, amount: undefined }));
                }}
                inputMode="decimal"
                placeholder="0,00"
                aria-invalid={!!errors.amount}
                className="h-14 w-full rounded-[14px] bg-fill pl-4 pr-10 text-[26px] font-bold tracking-[-0.02em] outline-none tnum placeholder:text-ink-3 focus:ring-2 focus:ring-accent/40"
                autoComplete="off"
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[20px] font-semibold text-ink-3">€</span>
            </div>
          </Field>

          <Field label="Periodicidad">
            <Segmented label="Periodicidad" value={d.cycle} onChange={(cycle) => set({ cycle })} options={[{ value: 'monthly', label: 'Mensual' }, { value: 'yearly', label: 'Anual' }]} />
          </Field>

          <AnimatePresence initial={false}>
            {d.cycle === 'yearly' && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <Field label="Mes de renovación">
                  <div className="grid grid-cols-6 gap-1.5" role="radiogroup" aria-label="Mes de renovación">
                    {MONTHS_SHORT.map((m, i) => (
                      <Chip key={m} selected={d.month === i} onClick={() => set({ month: i })} label={capitalize(MONTHS[i])}>{capitalize(m)}</Chip>
                    ))}
                  </div>
                </Field>
              </motion.div>
            )}
          </AnimatePresence>

          <Field label="Día de renovación" hint={d.day >= 29 ? 'En los meses más cortos se cobrará el último día disponible.' : undefined}>
            <div className="grid grid-cols-7 gap-1.5" role="radiogroup" aria-label="Día de renovación">
              {Array.from({ length: 31 }, (_, i) => i + 1).map((n) => (
                <Chip key={n} selected={d.day === n} onClick={() => set({ day: n })} label={`Día ${n}`}>{n}</Chip>
              ))}
            </div>
          </Field>

          <Field label="Icono">
            <div className="flex gap-2" role="radiogroup" aria-label="Icono">
              {service && (
                <IconChoice selected={d.useLogo} onClick={() => set({ useLogo: true })} label="Logotipo">
                  <ServiceIcon serviceId={service.id} name={d.name} color={d.color} size={36} />
                </IconChoice>
              )}
              <IconChoice selected={!d.useLogo || !service} onClick={() => set({ useLogo: false })} label="Inicial">
                <ServiceIcon name={d.name || '?'} color={d.color} useLogo={false} size={36} />
              </IconChoice>
            </div>
          </Field>

          <Field label="Color identificativo">
            <div className="flex flex-wrap items-center gap-2.5" role="radiogroup" aria-label="Color identificativo">
              {[...new Set([service?.color, ...PALETTE].filter(Boolean) as string[])].map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={d.color.toLowerCase() === c.toLowerCase()}
                  aria-label={`Color ${c}`}
                  onClick={() => set({ color: c })}
                  className="grid h-8 w-8 place-items-center rounded-full transition active:scale-90"
                  style={{ background: c, boxShadow: d.color.toLowerCase() === c.toLowerCase() ? `0 0 0 2px var(--bg-elev), 0 0 0 4px ${c}` : 'inset 0 0 0 1px rgba(0,0,0,0.1)' }}
                >
                  {d.color.toLowerCase() === c.toLowerCase() && <Check size={15} strokeWidth={3} color="#fff" />}
                </button>
              ))}
              <label className="relative grid h-8 w-8 cursor-pointer place-items-center overflow-hidden rounded-full" style={{ background: 'conic-gradient(#e5484d,#f5a524,#46a758,#0090ff,#8e4ec6,#e5484d)' }} title="Color personalizado">
                <span className="sr-only">Color personalizado</span>
                <input type="color" value={d.color} onChange={(e) => set({ color: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" />
              </label>
            </div>
          </Field>

          <Field label="Categoría" htmlFor="f-cat">
            <select id="f-cat" value={d.category} onChange={(e) => set({ category: e.target.value as Category })} className="h-11 w-full appearance-none rounded-[12px] bg-fill px-3 text-[15px] outline-none focus:ring-2 focus:ring-accent/40">
              {Object.entries(CATEGORY_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </Field>

          <div className="sticky bottom-0 -mx-5 mt-2 space-y-2 bg-elev px-5 pb-1 pt-3">
            <PrimaryButton type="submit" tone="ink">{editing ? 'Guardar cambios' : 'Añadir suscripción'}</PrimaryButton>
            {editing && (
              <div className="flex gap-2">
                <PrimaryButton tone="soft" onClick={togglePause}>
                  {editing.paused ? <><Play size={17} /> Reactivar</> : <><Pause size={17} /> Pausar</>}
                </PrimaryButton>
                <PrimaryButton tone="danger" onClick={remove}>
                  <Trash2 size={17} /> Eliminar
                </PrimaryButton>
              </div>
            )}
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

function Field({ label, htmlFor, error, hint, children }: { label: string; htmlFor?: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      {htmlFor ? <label htmlFor={htmlFor} className="mb-1.5 block px-0.5 text-[13px] font-medium text-ink-2">{label}</label> : <p className="mb-1.5 px-0.5 text-[13px] font-medium text-ink-2">{label}</p>}
      {children}
      {error && <p className="mt-1.5 px-0.5 text-[13px] text-accent" role="alert">{error}</p>}
      {hint && !error && <p className="mt-1.5 px-0.5 text-[12.5px] text-ink-3">{hint}</p>}
    </div>
  );
}

function Chip({ selected, onClick, label, children }: { selected: boolean; onClick(): void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      onClick={onClick}
      className={`h-9 rounded-[10px] text-[14px] font-semibold transition tnum active:scale-90 ${selected ? 'bg-ink text-bg' : 'bg-fill text-ink hover:bg-fill-2'}`}
    >
      {children}
    </button>
  );
}

function IconChoice({ selected, onClick, label, children }: { selected: boolean; onClick(): void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-2xl py-2 pl-2 pr-4 text-[14px] font-medium transition active:scale-95"
      style={{ boxShadow: selected ? 'inset 0 0 0 2px var(--ink)' : 'inset 0 0 0 1px var(--line-strong)' }}
    >
      {children}
      {label}
    </button>
  );
}
