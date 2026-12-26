import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';
import { formatCents } from '../lib/money';

/**
 * Amount whose digits roll vertically with a soft blur when the value changes.
 * Characters are keyed from the right so cents and the € sign stay aligned.
 */
export function RollingAmount({ cents, className = '' }: { cents: number; className?: string }) {
  const reduce = useReducedMotion();
  const prev = useRef(cents);
  const dir = cents >= prev.current ? 1 : -1;
  if (prev.current !== cents) prev.current = cents;
  const text = formatCents(cents).replace(/ /g, ' ');
  const chars = [...text];
  return (
    <span className={`relative inline-flex overflow-hidden tnum ${className}`} aria-label={formatCents(cents)} role="text">
      {chars.map((ch, i) => {
        const pos = chars.length - i;
        const isDigit = /\d/.test(ch);
        return (
          <span key={pos} aria-hidden className="relative inline-block">
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.span
                key={ch + pos}
                className="inline-block"
                custom={dir}
                initial={reduce || !isDigit ? { opacity: 0 } : { y: `${dir * 0.55}em`, opacity: 0, filter: 'blur(6px)' }}
                animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                exit={reduce || !isDigit ? { opacity: 0 } : { y: `${dir * -0.55}em`, opacity: 0, filter: 'blur(6px)' }}
                transition={{ type: 'spring', stiffness: 260, damping: 26, mass: 0.7, delay: isDigit ? Math.min(i, 6) * 0.022 : 0 }}
              >
                {ch}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
}
