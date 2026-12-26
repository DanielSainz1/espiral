import { motion } from 'framer-motion';
import { Check, ClipboardCopy, Download, Link2, Plus } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import scriptSource from '../widgets/scriptable/Espiral.js?raw';
import { buildScriptablePayload, SCRIPTABLE_APP_URL, SCRIPTABLE_RUN_URL } from '../widgets/scriptable';
import { useStore } from '../state/store';
import { useUI } from '../state/ui';
import { SectionTitle } from '../components/controls';

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

function Step({ n, title, children, action, done }: { n: number; title: string; children: ReactNode; action?: ReactNode; done?: boolean }) {
  return (
    <li className="flex gap-3.5 py-3.5">
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-bold ${done ? 'bg-ok text-white' : 'bg-ink text-bg'}`}>{done ? <Check size={15} strokeWidth={3} /> : n}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[15.5px] font-semibold tracking-[-0.01em]">{title}</p>
        <div className="mt-0.5 text-[13.5px] leading-snug text-ink-2">{children}</div>
        {action && <div className="mt-2.5">{action}</div>}
      </div>
    </li>
  );
}

function Btn({ onClick, href, children }: { onClick?(): void; href?: string; children: ReactNode }) {
  const cls = 'inline-flex items-center gap-1.5 rounded-full bg-fill px-3.5 py-2 text-[14px] font-semibold text-ink';
  if (href) return <motion.a whileTap={{ scale: 0.94 }} href={href} target="_blank" rel="noreferrer" className={cls}>{children}</motion.a>;
  return <motion.button whileTap={{ scale: 0.94 }} type="button" onClick={onClick} className={cls}>{children}</motion.button>;
}

/** Real iPhone home-screen widget through the free Scriptable app. */
export function IPhoneWidgetSetup() {
  const store = useStore();
  const ui = useUI();
  const [copied, setCopied] = useState(false);
  const [connected, setConnected] = useState(false);
  const base = `${location.origin}${import.meta.env.BASE_URL}`;

  const copyScript = async () => {
    const ok = await copy(scriptSource);
    setCopied(ok);
    ui.showToast({ text: ok ? 'Script copiado' : 'No se pudo copiar. Mantén pulsado para copiarlo a mano.' });
  };

  const connect = async () => {
    if (store.data.subscriptions.length === 0) return ui.showToast({ text: 'Añade antes alguna suscripción' });
    const ok = await copy(buildScriptablePayload(store.data.subscriptions, base));
    if (!ok) return ui.showToast({ text: 'No se pudieron copiar los datos' });
    setConnected(true);
    window.location.href = SCRIPTABLE_RUN_URL;
  };

  return (
    <section className="mt-9" aria-label="Widget en la pantalla de inicio del iPhone">
      <SectionTitle>En la pantalla de inicio del iPhone</SectionTitle>
      <p className="px-1 text-[14px] leading-snug text-ink-2">
        Con la app gratuita Scriptable, el calendario aparece como un widget de verdad. Se configura una vez y las fechas se actualizan solas cada día.
      </p>
      <ol className="mt-2 divide-y divide-line px-1">
        <Step n={1} title="Instala Scriptable" action={<Btn href={SCRIPTABLE_APP_URL}><Download size={16} /> App Store</Btn>}>
          Es gratuita y no pide cuenta.
        </Step>
        <Step n={2} title="Copia el script" done={copied} action={<Btn onClick={copyScript}><ClipboardCopy size={16} /> {copied ? 'Copiado' : 'Copiar script'}</Btn>}>
          En Scriptable pulsa <strong className="font-semibold text-ink">+</strong>, pega el texto, toca el título de arriba y llámalo <strong className="font-semibold text-ink">Espiral</strong>. Pulsa «OK».
        </Step>
        <Step n={3} title="Conecta tus datos" done={connected} action={<Btn onClick={connect}><Link2 size={16} /> Conectar datos</Btn>}>
          Se abrirá Scriptable y guardará tus suscripciones en el iPhone. Repite este paso cuando cambies alguna.
        </Step>
        <Step n={4} title="Añade el widget">
          Mantén pulsada la pantalla de inicio → <Plus size={13} className="inline -translate-y-px" /> → Scriptable → elige el tamaño grande para ver el calendario. Toca el widget en modo edición y en «Script» elige <strong className="font-semibold text-ink">Espiral</strong>.
        </Step>
      </ol>
    </section>
  );
}
