import { addMonths, compareYMD, daysInMonth, type YM, type YMD } from './dates';
import type { Subscription } from './types';

export interface Charge {
  sub: Subscription;
  date: YMD;
  amountCents: number;
}

/** The day a renewal lands on in a given month: day 31 becomes 30, 29 or 28 when needed. */
export function effectiveDay(day: number, y: number, m: number): number {
  return Math.min(Math.max(1, day), daysInMonth(y, m));
}

/** Charge of one subscription in a month, or null. Paused subscriptions never charge. */
export function chargeInMonth(sub: Subscription, { y, m }: YM): Charge | null {
  if (sub.paused) return null;
  if (sub.cycle === 'yearly' && sub.month !== m) return null;
  return { sub, date: { y, m, d: effectiveDay(sub.day, y, m) }, amountCents: sub.amountCents };
}

export function chargesForMonth(subs: Subscription[], ym: YM): Charge[] {
  const out: Charge[] = [];
  for (const s of subs) {
    const c = chargeInMonth(s, ym);
    if (c) out.push(c);
  }
  return out.sort((a, b) => a.date.d - b.date.d || b.amountCents - a.amountCents || a.sub.name.localeCompare(b.sub.name, 'es'));
}

export function sumCents(charges: Charge[]): number {
  return charges.reduce((acc, c) => acc + c.amountCents, 0);
}

/** Charges grouped by day of month. */
export function chargesByDay(charges: Charge[]): Map<number, Charge[]> {
  const map = new Map<number, Charge[]>();
  for (const c of charges) {
    const list = map.get(c.date.d);
    if (list) list.push(c);
    else map.set(c.date.d, [c]);
  }
  return map;
}

/** Charges from `from` (inclusive) onwards, up to `limit`, looking ahead up to 25 months. */
export function nextCharges(subs: Subscription[], from: YMD, limit: number): Charge[] {
  const out: Charge[] = [];
  for (let i = 0; i < 25 && out.length < limit; i++) {
    const ym = addMonths(from, i);
    for (const c of chargesForMonth(subs, ym)) {
      if (compareYMD(c.date, from) >= 0) out.push(c);
      if (out.length >= limit) break;
    }
  }
  return out;
}

/** Equivalent monthly cost (yearly divided by 12, in cents, not rounded). */
export function monthlyEquivalent(sub: Subscription): number {
  return sub.cycle === 'monthly' ? sub.amountCents : sub.amountCents / 12;
}

export type MonthMode = 'current' | 'future' | 'past';

export interface MonthSummary {
  mode: MonthMode;
  /** Headline amount: pending (current month, today included) or month total. */
  headlineCents: number;
  totalCents: number;
  pendingCount: number;
  totalCount: number;
  /** Charges to list under "Próximos cargos". */
  listed: Charge[];
  all: Charge[];
}

export function summarizeMonth(subs: Subscription[], ym: YM, today: YMD): MonthSummary {
  const all = chargesForMonth(subs, ym);
  const totalCents = sumCents(all);
  const cmp = ym.y * 12 + ym.m - (today.y * 12 + today.m);
  if (cmp === 0) {
    const pending = all.filter((c) => c.date.d >= today.d);
    return { mode: 'current', headlineCents: sumCents(pending), totalCents, pendingCount: pending.length, totalCount: all.length, listed: pending, all };
  }
  const mode: MonthMode = cmp > 0 ? 'future' : 'past';
  return { mode, headlineCents: totalCents, totalCents, pendingCount: mode === 'future' ? all.length : 0, totalCount: all.length, listed: all, all };
}
