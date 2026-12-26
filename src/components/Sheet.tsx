import { AnimatePresence, motion, useDragControls, type PanInfo } from 'framer-motion';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { haptic } from '../lib/haptics';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose(): void;
  title: string;
  /** Visually hide the title (still announced to screen readers). */
  hideTitle?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  headerAction?: ReactNode;
}

/** iOS-style bottom sheet: springs up, drags down to dismiss, Escape closes, traps focus. */
export function Sheet({ open, onClose, title, hideTitle, children, footer, headerAction }: Props) {
  const titleId = useId();
  const drag = useDragControls();
  const panel = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const count = Number(root.dataset.sheets ?? 0) + 1;
    if (count === 1) root.style.setProperty('--sheet-origin', `${window.scrollY + window.innerHeight / 2}px`);
    root.dataset.sheets = String(count);
    haptic(6);
    lastFocus.current = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => panel.current?.focus({ preventScroll: true }), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select,textarea,a[href],[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      const left = Number(root.dataset.sheets ?? 1) - 1;
      if (left <= 0) delete root.dataset.sheets;
      else root.dataset.sheets = String(left);
      lastFocus.current?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 600) onClose();
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <motion.div
            className="absolute inset-0"
            style={{ background: 'var(--backdrop)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[34px] bg-elev outline-none sm:max-w-[440px] sm:rounded-[30px]"
            style={{ boxShadow: 'var(--shadow-sheet)' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%', transition: { type: 'spring', damping: 36, stiffness: 340 } }}
            transition={{ type: 'spring', damping: 30, stiffness: 300, mass: 0.8 }}
            drag="y"
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.02, bottom: 0.9 }}
            onDragEnd={onDragEnd}
          >
            <div className="shrink-0 touch-none pt-2" onPointerDown={(e) => drag.start(e)}>
              <div className="mx-auto h-[5px] w-9 rounded-full bg-fill-2" aria-hidden />
              <div className="flex items-center gap-2 px-5 pb-2 pt-3">
                <h2 id={titleId} className={hideTitle ? 'sr-only' : 'flex-1 text-[19px] font-semibold tracking-[-0.01em]'}>
                  {title}
                </h2>
                {hideTitle && <div className="flex-1" />}
                {headerAction}
                <button type="button" onClick={onClose} aria-label="Cerrar" className="grid h-8 w-8 place-items-center rounded-full bg-fill text-ink-2 transition active:scale-90">
                  <X size={17} strokeWidth={2.4} />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">{children}</div>
            {footer && <div className="safe-bottom shrink-0 border-t border-line px-5 pt-3">{footer}</div>}
            {!footer && <div className="safe-bottom shrink-0" />}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
