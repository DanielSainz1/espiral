import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Lock, Sparkles } from 'lucide-react';
import { useStore } from '../state/store';
import { Logo } from './Header';
import { PrimaryButton } from './controls';

export function Onboarding() {
  const store = useStore();
  const show = store.loaded && !store.data.settings.onboarded && store.data.subscriptions.length === 0;
  const points = [
    { icon: <CalendarDays size={19} />, title: 'Cada cargo en su día', text: 'Un calendario de escritorio con tus renovaciones.' },
    { icon: <Sparkles size={19} />, title: 'Añadir en segundos', text: 'Elige el servicio y solo indica importe y día.' },
    { icon: <Lock size={19} />, title: 'Privado por diseño', text: 'Sin registro ni banco. Todo queda en tu dispositivo.' },
  ];
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0" style={{ background: 'var(--backdrop)' }} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ob-title"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="paper safe-bottom relative w-full rounded-t-[30px] px-6 pt-8 sm:max-w-[420px] sm:rounded-[30px] sm:pb-6"
          >
            <Logo size={44} />
            <h2 id="ob-title" className="mt-4 text-[28px] font-bold leading-tight tracking-[-0.03em]">Tus suscripciones, a la vista</h2>
            <p className="mt-1.5 text-[15.5px] text-ink-2">Sabe en un vistazo cuánto te queda por pagar y qué se renueva cada día.</p>
            <ul className="my-6 space-y-4">
              {points.map((p, i) => (
                <motion.li key={p.title} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.15 + i * 0.07 } }} className="flex gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-accent-soft text-accent">{p.icon}</span>
                  <span>
                    <span className="block text-[15.5px] font-semibold">{p.title}</span>
                    <span className="block text-[14px] text-ink-2">{p.text}</span>
                  </span>
                </motion.li>
              ))}
            </ul>
            <div className="space-y-2 pb-2">
              <PrimaryButton tone="ink" onClick={() => store.loadDemo()}>Ver con datos de demostración</PrimaryButton>
              <PrimaryButton tone="soft" onClick={() => store.setSettings({ onboarded: true })}>Empezar desde cero</PrimaryButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
