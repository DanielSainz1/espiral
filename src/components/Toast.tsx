import { AnimatePresence, motion } from 'framer-motion';
import { useUI } from '../state/ui';

export function Toast() {
  const { toast, dismissToast } = useUI();
  return (
    <div className="pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-4" style={{ bottom: 'max(calc(env(safe-area-inset-bottom) + 84px), 96px)' }} aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 420 }}
            className="pointer-events-auto flex max-w-[420px] items-center gap-3 rounded-2xl bg-ink py-3 pl-4 pr-2 text-[15px] text-bg"
            style={{ boxShadow: 'var(--shadow-soft)' }}
            role="status"
          >
            <span className="min-w-0 flex-1 truncate">{toast.text}</span>
            {toast.onAction ? (
              <button
                type="button"
                className="rounded-xl px-3 py-1.5 font-semibold text-accent transition active:scale-95"
                style={{ filter: 'brightness(1.25)' }}
                onClick={() => {
                  toast.onAction?.();
                  dismissToast();
                }}
              >
                {toast.actionLabel ?? 'Deshacer'}
              </button>
            ) : (
              <span className="w-2" />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
