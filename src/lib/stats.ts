import { addMonths, type YM } from './dates';
import { chargesForMonth, monthlyEquivalent, sumCents } from './schedule';
import type { Category, Subscription } from './types';

export interface Stats {
  monthlyRecurringCents: number;
  yearlyEstimateCents: number;
  activeCount: number;
  pausedCount: number;
  averageMonthlyCents: number;
  mostExpensive: { sub: Subscription; monthlyCents: number }[];
  byCategory: { category: Category; monthlyCents: number; share: number }[];
  forecast: { ym: YM; cents: number; count: number }[];
}

export function computeStats(subs: Subscription[], from: YM): Stats {
  const active = subs.filter((s) => !s.paused);
  const monthlyRecurringCents = active.filter((s) => s.cycle === 'monthly').reduce((a, s) => a + s.amountCents, 0);
  const yearlyOnly = active.filter((s) => s.cycle === 'yearly').reduce((a, s) => a + s.amountCents, 0);
  const yearlyEstimateCents = monthlyRecurringCents * 12 + yearlyOnly;
  const averageMonthlyCents = Math.round(yearlyEstimateCents / 12);

  const mostExpensive = active
    .map((sub) => ({ sub, monthlyCents: monthlyEquivalent(sub) }))
    .sort((a, b) => b.monthlyCents - a.monthlyCents)
    .slice(0, 5);

  const catMap = new Map<Category, number>();
  for (const s of active) catMap.set(s.category, (catMap.get(s.category) ?? 0) + monthlyEquivalent(s));
  const totalMonthly = [...catMap.values()].reduce((a, b) => a + b, 0);
  const byCategory = [...catMap.entries()]
    .map(([category, monthlyCents]) => ({ category, monthlyCents, share: totalMonthly ? monthlyCents / totalMonthly : 0 }))
    .sort((a, b) => b.monthlyCents - a.monthlyCents);

  const forecast = Array.from({ length: 12 }, (_, i) => {
    const ym = addMonths(from, i);
    const charges = chargesForMonth(subs, ym);
    return { ym, cents: sumCents(charges), count: charges.length };
  });

  return { monthlyRecurringCents, yearlyEstimateCents, activeCount: active.length, pausedCount: subs.length - active.length, averageMonthlyCents, mostExpensive, byCategory, forecast };
}
