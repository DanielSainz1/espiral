import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { formatCents, formatCentsParts } from '../lib/money';

interface Props {
  cents: number;
  className?: string;
  /** Render cents and currency smaller than the integer part. */
  split?: boolean;
  restClassName?: string;
}

/** Counts smoothly from the previous amount to the new one. */
export function AnimatedAmount({ cents, className, split, restClassName = 'text-[0.5em] font-semibold' }: Props) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(cents);
  const from = useRef(cents);
  useEffect(() => {
    if (reduce || from.current === cents) {
      from.current = cents;
      setShown(cents);
      return;
    }
    const ctrl = animate(from.current, cents, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    from.current = cents;
    return () => ctrl.stop();
  }, [cents, reduce]);

  const label = formatCents(cents);
  if (!split) return <span className={`tnum ${className ?? ''}`} aria-label={label}><span aria-hidden>{formatCents(shown)}</span></span>;
  const { main, rest } = formatCentsParts(shown);
  return (
    <span className={`tnum ${className ?? ''}`} aria-label={label}>
      <span aria-hidden>{main}</span>
      <span aria-hidden className={restClassName}>{rest.startsWith(',') ? rest.replace(/\s/, ' ') : ` ${rest}`}</span>
    </span>
  );
}
