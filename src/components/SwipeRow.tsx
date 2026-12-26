import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { useRef, useState, type ReactNode } from 'react';
import { haptic } from '../lib/haptics';

export interface SwipeAction {
  label: string;
  icon: ReactNode;
  tone: 'danger' | 'warn' | 'neutral';
  onAction(): void;
}

const ACTION_W = 74;
const TONE: Record<SwipeAction['tone'], string> = { danger: 'var(--danger)', warn: 'var(--warn)', neutral: 'var(--ink-2)' };

/** iOS-style swipe actions: drag left to reveal, a long swipe triggers the last (destructive) action. */
export function SwipeRow({ children, actions, onTap, label }: { children: ReactNode; actions: SwipeAction[]; onTap(): void; label: string }) {
  const x = useMotionValue(0);
  const width = ACTION_W * actions.length;
  const [open, setOpen] = useState(false);
  const dragged = useRef(false);
  const full = useRef(false);
  const actionsOpacity = useTransform(x, [-24, 0], [1, 0]);

  const settle = (to: number) => {
    animate(x, to, { type: 'spring', stiffness: 520, damping: 42 });
    setOpen(to !== 0);
  };

  const onDrag = (_: unknown, info: PanInfo) => {
    const isFull = info.offset.x < -width - 70;
    if (isFull !== full.current) {
      full.current = isFull;
      haptic(10);
    }
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    window.setTimeout(() => (dragged.current = false), 0);
    if (full.current) {
      full.current = false;
      settle(0);
      actions[actions.length - 1].onAction();
      return;
    }
    const shouldOpen = x.get() < -width / 2 || info.velocity.x < -350;
    settle(shouldOpen && info.velocity.x < 600 ? -width : 0);
  };

  return (
    <div className="relative overflow-hidden">
      <motion.div className="absolute inset-y-0 right-0 flex" style={{ opacity: actionsOpacity }}>
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => {
              settle(0);
              a.onAction();
            }}
            className="flex h-full flex-col items-center justify-center gap-1 text-[12px] font-semibold text-white"
            style={{ width: ACTION_W, background: TONE[a.tone] }}
          >
            {a.icon}
            {a.label}
          </button>
        ))}
      </motion.div>
      <motion.div
        role="button"
        tabIndex={0}
        aria-label={label}
        className="relative bg-bg outline-none"
        style={{ x, touchAction: 'pan-y' }}
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -width, right: 0 }}
        dragElastic={{ left: 0.5, right: 0.08 }}
        dragMomentum={false}
        onDragStart={() => (dragged.current = true)}
        onDrag={onDrag}
        onDragEnd={onDragEnd}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onTap();
          }
        }}
        onClick={() => {
          if (dragged.current) return;
          if (open) return settle(0);
          onTap();
        }}
        whileTap={{ scale: 0.985 }}
      >
        {children}
      </motion.div>
    </div>
  );
}
