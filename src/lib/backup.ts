import { DEFAULT_SETTINGS, type AppData, type Category, type Subscription } from './types';
import { newId } from './id';
import { MAX_CENTS } from './money';

const CATEGORIES: Category[] = ['video', 'musica', 'nube', 'ia', 'software', 'juegos', 'deporte', 'finanzas', 'otros'];
const HEX = /^#[0-9a-fA-F]{6}$/;

export function exportBackup(data: AppData): string {
  return JSON.stringify({ app: 'espiral', exportedAt: new Date().toISOString(), ...data }, null, 2);
}

export class BackupError extends Error {}

function sanitizeSub(raw: unknown): Subscription {
  if (!raw || typeof raw !== 'object') throw new BackupError('Hay una suscripción con un formato no válido.');
  const r = raw as Record<string, unknown>;
  const name = typeof r.name === 'string' ? r.name.trim().slice(0, 60) : '';
  const amountCents = Number(r.amountCents);
  const day = Number(r.day);
  const month = Number(r.month ?? 0);
  if (!name) throw new BackupError('Hay una suscripción sin nombre.');
  if (!Number.isInteger(amountCents) || amountCents <= 0 || amountCents > MAX_CENTS) throw new BackupError(`El importe de «${name}» no es válido.`);
  if (!Number.isInteger(day) || day < 1 || day > 31) throw new BackupError(`El día de renovación de «${name}» no es válido.`);
  if (!Number.isInteger(month) || month < 0 || month > 11) throw new BackupError(`El mes de renovación de «${name}» no es válido.`);
  const now = Date.now();
  return {
    id: typeof r.id === 'string' && r.id ? r.id.slice(0, 64) : newId(),
    name,
    amountCents,
    cycle: r.cycle === 'yearly' ? 'yearly' : 'monthly',
    day,
    month,
    serviceId: typeof r.serviceId === 'string' ? r.serviceId.slice(0, 40) : undefined,
    useLogo: r.useLogo !== false,
    color: typeof r.color === 'string' && HEX.test(r.color) ? r.color : '#6F6A63',
    category: CATEGORIES.includes(r.category as Category) ? (r.category as Category) : 'otros',
    paused: r.paused === true,
    demo: r.demo === true ? true : undefined,
    createdAt: Number.isFinite(Number(r.createdAt)) ? Number(r.createdAt) : now,
    updatedAt: now,
  };
}

/** Parses and validates a backup file. Throws BackupError with a Spanish, user-facing message. */
export function parseBackup(text: string): AppData {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new BackupError('El archivo no es una copia de seguridad válida.');
  }
  if (!json || typeof json !== 'object' || !Array.isArray((json as { subscriptions?: unknown }).subscriptions)) {
    throw new BackupError('El archivo no contiene suscripciones de Espiral.');
  }
  const j = json as { subscriptions: unknown[]; settings?: Record<string, unknown> };
  if (j.subscriptions.length > 500) throw new BackupError('La copia contiene demasiadas suscripciones.');
  const subscriptions = j.subscriptions.map(sanitizeSub);
  const ids = new Set<string>();
  for (const s of subscriptions) {
    if (ids.has(s.id)) s.id = newId();
    ids.add(s.id);
  }
  const st = j.settings ?? {};
  return {
    version: 1,
    subscriptions,
    settings: {
      theme: st.theme === 'light' || st.theme === 'dark' ? st.theme : DEFAULT_SETTINGS.theme,
      widgetStyle: st.widgetStyle === 'papel' || st.widgetStyle === 'grafito' ? st.widgetStyle : 'auto',
      onboarded: true,
    },
  };
}
