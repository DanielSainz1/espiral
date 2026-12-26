import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export function IconButton({ label, onClick, children, className = '' }: { label: string; onClick(): void; children: ReactNode; className?: string }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.88 }}
      transition={{ type: 'spring', stiffness: 600, damping: 30 }}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-2 max-[359px]:w-9 transition-colors hover:bg-fill hover:text-ink ${className}`}
    >
      {children}
    </motion.button>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange(v: T): void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="relative flex rounded-[12px] bg-fill p-[3px]">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`relative z-10 flex-1 rounded-[9px] px-3 py-[7px] text-[14px] font-medium transition-colors ${active ? 'text-ink' : 'text-ink-2'}`}
          >
            {active && (
              <motion.span layoutId={`seg-${label}`} className="absolute inset-0 -z-10 rounded-[9px] bg-paper" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 0 0 0.5px rgba(0,0,0,0.04)' }} transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
            )}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function PrimaryButton({ children, onClick, type = 'button', disabled, tone = 'accent', className = '' }: { children: ReactNode; onClick?(): void; type?: 'button' | 'submit'; disabled?: boolean; tone?: 'accent' | 'ink' | 'soft' | 'danger'; className?: string }) {
  const tones = {
    accent: 'bg-accent text-accent-ink',
    ink: 'bg-ink text-bg',
    soft: 'bg-fill text-ink',
    danger: 'bg-accent-soft text-accent',
  } as const;
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      className={`flex h-[50px] w-full items-center justify-center gap-2 rounded-[15px] text-[16px] font-semibold transition-opacity disabled:opacity-40 ${tones[tone]} ${className}`}
    >
      {children}
    </motion.button>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-2 flex items-baseline justify-between px-1">
      <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-ink-3">{children}</h2>
      {aside}
    </div>
  );
}
