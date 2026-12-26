import { formatDayMonth, type YMD } from '../lib/dates';
import { formatCents } from '../lib/money';
import { chargesForMonth, nextCharges, summarizeMonth } from '../lib/schedule';
import type { Subscription } from '../lib/types';

/**
 * Platform-neutral data contract for home-screen widgets.
 * The web app writes it to IndexedDB on every change; a native shell (WidgetKit / Glance)
 * reads the same JSON from a shared container. See docs/WIDGETS.md.
 */
export interface WidgetSnapshot {
  schema: 1;
  generatedAt: string;
  month: { year: number; month: number; label: string };
  today: number;
  pendingCents: number;
  pendingLabel: string;
  next: { name: string; serviceId?: string; color: string; date: string; dateLabel: string; amountCents: number; amountLabel: string }[];
  /** Day of month -> colours of the services renewing that day. */
  marks: Record<number, string[]>;
}

export function buildWidgetSnapshot(subs: Subscription[], today: YMD): WidgetSnapshot {
  const summary = summarizeMonth(subs, today, today);
  const marks: Record<number, string[]> = {};
  for (const c of chargesForMonth(subs, today)) (marks[c.date.d] ??= []).push(c.sub.color);
  return {
    schema: 1,
    generatedAt: new Date().toISOString(),
    month: { year: today.y, month: today.m, label: new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(new Date(today.y, today.m, 1)) },
    today: today.d,
    pendingCents: summary.headlineCents,
    pendingLabel: formatCents(summary.headlineCents),
    next: nextCharges(subs, today, 3).map((c) => ({
      name: c.sub.name,
      serviceId: c.sub.serviceId,
      color: c.sub.color,
      date: `${c.date.y}-${String(c.date.m + 1).padStart(2, '0')}-${String(c.date.d).padStart(2, '0')}`,
      dateLabel: formatDayMonth(c.date, today.y),
      amountCents: c.amountCents,
      amountLabel: formatCents(c.amountCents),
    })),
    marks,
  };
}
