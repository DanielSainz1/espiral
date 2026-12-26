import { motion } from 'framer-motion';
import { BarChart3, CalendarDays, LayoutGrid, Plus } from 'lucide-react';
import { haptic } from '../lib/haptics';

export type Tab = 'home' | 'stats' | 'widgets';

const TABS: { id: Tab; label: string; icon: typeof CalendarDays }[] = [
  { id: 'home', label: 'Calendario', icon: CalendarDays },
  { id: 'stats', label: 'Estadísticas', icon: BarChart3 },
  { id: 'widgets', label: 'Widgets', icon: LayoutGrid },
];

/** Floating glass dock: three destinations and the add button. */
export function Dock({ active, onTab, onAdd }: { active: Tab; onTab(t: Tab): void; onAdd(): void }) {
  return (
    <nav
      aria-label="Navegación principal"
      className="dock fixed inset-x-0 z-40 flex justify-center gap-2.5 transition-[opacity,transform] duration-300"
      style={{ bottom: 'max(calc(env(safe-area-inset-bottom) + 6px), 18px)' }}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 26, delay: 0.15 } }}
        className="glass flex items-center gap-1 rounded-full p-1.5"
        style={{ boxShadow: 'var(--shadow-soft)' }}
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const on = active === id;
          return (
            <motion.button
              key={id}
              type="button"
              whileTap={{ scale: 0.88 }}
              onClick={() => {
                if (!on) haptic(6);
                onTab(id);
              }}
              aria-label={label}
              aria-current={on ? 'page' : undefined}
              className={`relative grid h-11 w-[58px] place-items-center rounded-full transition-colors ${on ? 'text-ink' : 'text-ink-2'}`}
            >
              {on && <motion.span layoutId="dock-pill" className="absolute inset-0 rounded-full bg-fill-2" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <Icon size={21} strokeWidth={on ? 2.3 : 2} className="relative" />
            </motion.button>
          );
        })}
      </motion.div>
      <motion.button
        type="button"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 380, damping: 20, delay: 0.25 } }}
        whileTap={{ scale: 0.86, rotate: 90 }}
        onClick={() => {
          haptic(8);
          onAdd();
        }}
        aria-label="Añadir suscripción"
        className="grid h-[56px] w-[56px] place-items-center rounded-full bg-ink text-bg"
        style={{ boxShadow: 'var(--shadow-soft)' }}
      >
        <Plus size={25} strokeWidth={2.4} />
      </motion.button>
    </nav>
  );
}
