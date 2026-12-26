import { BarChart3, ChevronRight, Download, FlaskConical, LayoutGrid, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { BackupError, exportBackup, parseBackup } from '../lib/backup';
import type { ThemePref } from '../lib/types';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { ConfirmSheet, type ConfirmSpec } from './ConfirmSheet';
import { Sheet } from './Sheet';
import { Segmented, SectionTitle } from './controls';

export function SettingsSheet({ navigate }: { navigate(route: string): void }) {
  const ui = useUI();
  const store = useStore();
  const file = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState<ConfirmSpec | null>(null);
  const subs = store.data.subscriptions;
  const demoCount = subs.filter((s) => s.demo).length;

  const doExport = () => {
    const blob = new Blob([exportBackup(store.data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const t = store.today;
    a.href = url;
    a.download = `espiral-copia-${t.y}-${String(t.m + 1).padStart(2, '0')}-${String(t.d).padStart(2, '0')}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    ui.showToast({ text: 'Copia de seguridad exportada' });
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 2_000_000) return ui.showToast({ text: 'El archivo es demasiado grande.' });
    try {
      const next = parseBackup(await f.text());
      const apply = () => {
        store.replaceAll({ ...next, settings: { ...next.settings, theme: store.data.settings.theme } });
        ui.showToast({ text: `Copia importada · ${next.subscriptions.length} suscripciones` });
      };
      if (subs.length === 0) apply();
      else setConfirm({ title: 'Importar copia', text: `Se sustituirán tus ${subs.length} suscripciones actuales por las ${next.subscriptions.length} de la copia.`, confirm: 'Importar y sustituir', onConfirm: apply });
    } catch (e) {
      ui.showToast({ text: e instanceof BackupError ? e.message : 'No se ha podido leer el archivo.' });
    } finally {
      if (file.current) file.current.value = '';
    }
  };

  const go = (r: string) => {
    ui.closeSheet();
    navigate(r);
  };

  return (
    <>
      <Sheet open={ui.sheet === 'settings'} onClose={ui.closeSheet} title="Ajustes">
        <SectionTitle>Apariencia</SectionTitle>
        <div className="mb-6">
          <Segmented<ThemePref>
            label="Tema"
            value={store.data.settings.theme}
            onChange={(theme) => store.setSettings({ theme })}
            options={[{ value: 'system', label: 'Automático' }, { value: 'light', label: 'Claro' }, { value: 'dark', label: 'Oscuro' }]}
          />
        </div>

        <Group>
          <Row icon={<BarChart3 size={18} />} label="Estadísticas" onClick={() => go('#/estadisticas')} chevron />
          <Row icon={<LayoutGrid size={18} />} label="Widgets" onClick={() => go('#/widgets')} chevron />
        </Group>

        <SectionTitle>Copia de seguridad</SectionTitle>
        <Group>
          <Row icon={<Download size={18} />} label="Exportar copia" detail="Archivo JSON" onClick={doExport} disabled={subs.length === 0} />
          <Row icon={<Upload size={18} />} label="Importar copia" onClick={() => file.current?.click()} />
        </Group>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />

        <SectionTitle>Datos</SectionTitle>
        <Group>
          {demoCount > 0 ? (
            <Row icon={<FlaskConical size={18} />} label="Quitar datos de demostración" detail={`${demoCount}`} onClick={() => { store.clearDemo(); ui.showToast({ text: 'Datos de demostración eliminados' }); }} />
          ) : (
            <Row
              icon={<FlaskConical size={18} />}
              label="Cargar datos de demostración"
              onClick={() => {
                store.loadDemo();
                ui.closeSheet();
                ui.showToast({ text: 'Demostración cargada · puedes quitarla desde Ajustes' });
              }}
            />
          )}
          <Row
            icon={<Trash2 size={18} />}
            label="Borrar todos los datos"
            danger
            disabled={subs.length === 0}
            onClick={() => setConfirm({ title: 'Borrar todos los datos', text: 'Se eliminarán todas tus suscripciones de este dispositivo. Exporta antes una copia si quieres conservarlas.', confirm: 'Borrar todo', danger: true, onConfirm: () => { store.resetAll(); ui.showToast({ text: 'Datos eliminados' }); } })}
          />
        </Group>

        <div className="mb-2 mt-2 flex gap-3 rounded-2xl bg-fill p-4 text-[13.5px] leading-snug text-ink-2">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-ink" />
          <p>
            Tus datos se guardan solo en este dispositivo. Espiral no necesita registro ni conexión con tu banco y funciona sin conexión. Los cargos se muestran como <strong className="font-semibold text-ink">previstos</strong> según su fecha de renovación, no como pagos confirmados.
          </p>
        </div>
        {store.persistError && <p className="mb-2 rounded-2xl bg-accent-soft p-3 text-[13.5px] text-accent">Este navegador no permite guardar datos (¿modo privado?). Los cambios se perderán al cerrar la app.</p>}
        <p className="pb-2 pt-3 text-center text-[12px] text-ink-3">Espiral 1.0</p>
      </Sheet>
      <ConfirmSheet spec={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}

function Group({ children }: { children: ReactNode }) {
  return <div className="mb-6 overflow-hidden rounded-[18px] bg-paper [&>*+*]:border-t [&>*+*]:border-line" style={{ boxShadow: 'inset 0 0 0 1px var(--line)' }}>{children}</div>;
}

function Row({ icon, label, detail, onClick, chevron, danger, disabled }: { icon: ReactNode; label: string; detail?: string; onClick(): void; chevron?: boolean; danger?: boolean; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`flex w-full items-center gap-3 px-4 py-3.5 text-left text-[15.5px] transition hover:bg-fill active:bg-fill disabled:opacity-40 ${danger ? 'text-accent' : ''}`}>
      <span className={danger ? '' : 'text-ink-2'}>{icon}</span>
      <span className="flex-1 font-medium">{label}</span>
      {detail && <span className="text-[14px] text-ink-3">{detail}</span>}
      {chevron && <ChevronRight size={17} className="text-ink-3" />}
    </button>
  );
}
