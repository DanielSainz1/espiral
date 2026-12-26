import { ChevronLeft } from 'lucide-react';

export function ScreenHeader({ title, onBack }: { title: string; onBack(): void }) {
  return (
    <header className="flex items-center gap-1 py-2">
      <button type="button" onClick={onBack} className="-ml-2 flex items-center gap-0.5 rounded-full py-2 pl-1 pr-3 text-[16px] font-medium text-accent active:opacity-60">
        <ChevronLeft size={22} /> Inicio
      </button>
      <h1 className="sr-only">{title}</h1>
    </header>
  );
}
