import { List, Settings2 } from 'lucide-react';
import { IconButton } from './controls';

export function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="3" y="5.5" width="18" height="15.5" rx="4.5" fill="var(--paper)" stroke="var(--line-strong)" />
      <path d="M8 3.2v4.6M12 3.2v4.6M16 3.2v4.6" stroke="var(--ink-2)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="14.2" r="3.2" fill="var(--ink)" />
    </svg>
  );
}

interface Props {
  title: string;
  demo?: boolean;
  onManage?(): void;
  onSettings?(): void;
}

/** Centered iOS navigation bar. */
export function NavBar({ title, demo, onManage, onSettings }: Props) {
  return (
    <header className="relative flex h-[52px] items-center justify-between">
      <div className="w-[88px]">{onManage && <IconButton label="Gestionar suscripciones" onClick={onManage}><List size={21} /></IconButton>}</div>
      <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold tracking-[-0.01em]">{title}</h1>
      <div className="flex w-[88px] items-center justify-end gap-1">
        {demo && (
          <button type="button" onClick={onSettings} aria-label="Datos de demostración. Abrir ajustes" className="rounded-full bg-fill px-2 py-[3px] text-[11px] font-semibold text-ink-2">
            Demo
          </button>
        )}
        {onSettings && <IconButton label="Ajustes" onClick={onSettings}><Settings2 size={20} /></IconButton>}
      </div>
    </header>
  );
}
