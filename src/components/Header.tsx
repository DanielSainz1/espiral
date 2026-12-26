import { BarChart3, List, Moon, Settings2, Sun } from 'lucide-react';
import { IconButton } from './controls';

interface Props {
  resolvedTheme: 'light' | 'dark';
  demo: boolean;
  onToggleTheme(): void;
  onStats(): void;
  onManage(): void;
  onSettings(): void;
}

export function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="3" y="5.5" width="18" height="15.5" rx="4" fill="var(--accent)" />
      <rect x="3" y="10" width="18" height="11" rx="4" fill="var(--paper)" />
      <rect x="3" y="5.5" width="18" height="15.5" rx="4" fill="none" stroke="var(--line-strong)" />
      <path d="M8 3.2v4.6M12 3.2v4.6M16 3.2v4.6" stroke="var(--ink-2)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="15.3" r="2.1" fill="var(--ink)" />
    </svg>
  );
}

export function Header({ resolvedTheme, demo, onToggleTheme, onStats, onManage, onSettings }: Props) {
  return (
    <header className="flex items-center gap-1 py-2">
      <div className="flex min-w-0 flex-1 items-center gap-2 pl-1">
        <Logo />
        <span className={`text-[17px] font-semibold tracking-[-0.02em] ${demo ? 'max-[359px]:sr-only' : ''}`}>Espiral</span>
        {demo && (
          <button type="button" onClick={onSettings} aria-label="Datos de demostración. Abrir ajustes" className="ml-1 shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-[12px] font-semibold text-accent">
            Demo
          </button>
        )}
      </div>
      <IconButton label="Estadísticas" onClick={onStats}><BarChart3 size={20} /></IconButton>
      <IconButton label="Gestionar suscripciones" onClick={onManage}><List size={21} /></IconButton>
      <IconButton label={resolvedTheme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} onClick={onToggleTheme}>
        {resolvedTheme === 'dark' ? <Sun size={20} /> : <Moon size={19} />}
      </IconButton>
      <IconButton label="Ajustes" onClick={onSettings}><Settings2 size={20} /></IconButton>
    </header>
  );
}
