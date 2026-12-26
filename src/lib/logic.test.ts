import { describe, expect, it } from 'vitest';
import { centsToInput, formatCents, parseEuroToCents } from './money';
import { addMonths, daysBetween, daysInMonth, isLeapYear, relativeDay, weekdayMon } from './dates';
import { chargesForMonth, effectiveDay, nextCharges, summarizeMonth } from './schedule';
import { computeStats } from './stats';
import { exportBackup, parseBackup, BackupError } from './backup';
import { DEFAULT_SETTINGS, type Subscription } from './types';

const sub = (p: Partial<Subscription>): Subscription => ({
  id: p.id ?? Math.random().toString(36), name: 'X', amountCents: 1000, cycle: 'monthly', day: 1, month: 0,
  useLogo: false, color: '#000000', category: 'otros', paused: false, createdAt: 0, updatedAt: 0, ...p,
});
const nbsp = (s: string) => s.replace(/ /g, ' ');

describe('money', () => {
  it('formats es-ES euros', () => {
    expect(nbsp(formatCents(12784))).toBe('127,84 €');
    expect(nbsp(formatCents(123456))).toBe('1234,56 €');
    expect(nbsp(formatCents(1234567))).toBe('12.345,67 €');
  });
  it('parses user input to cents', () => {
    expect(parseEuroToCents('13,99')).toBe(1399);
    expect(parseEuroToCents('13.99')).toBe(1399);
    expect(parseEuroToCents('1.234,56')).toBe(123456);
    expect(parseEuroToCents('1,234.56')).toBe(123456);
    expect(parseEuroToCents('9 €')).toBe(900);
    expect(parseEuroToCents('0,5')).toBe(50);
    expect(parseEuroToCents('1.000')).toBe(100000);
    expect(parseEuroToCents('0')).toBeNull();
    expect(parseEuroToCents('abc')).toBeNull();
    expect(parseEuroToCents('1,999')).toBe(199900);
    expect(centsToInput(1399)).toBe('13,99');
  });
  it('sums in cents without float drift', () => {
    const subs = Array.from({ length: 10 }, () => sub({ amountCents: 10 }));
    expect(summarizeMonth(subs, { y: 2026, m: 0 }, { y: 2025, m: 0, d: 1 }).totalCents).toBe(100);
  });
});

describe('dates', () => {
  it('handles month lengths and leap years', () => {
    expect(daysInMonth(2024, 1)).toBe(29);
    expect(daysInMonth(2026, 1)).toBe(28);
    expect(daysInMonth(2000, 1)).toBe(29);
    expect(daysInMonth(1900, 1)).toBe(28);
    expect(daysInMonth(2026, 3)).toBe(30);
    expect(isLeapYear(2028)).toBe(true);
  });
  it('crosses years', () => {
    expect(addMonths({ y: 2026, m: 11 }, 1)).toEqual({ y: 2027, m: 0 });
    expect(addMonths({ y: 2026, m: 0 }, -1)).toEqual({ y: 2025, m: 11 });
    expect(addMonths({ y: 2026, m: 5 }, -18)).toEqual({ y: 2024, m: 11 });
    expect(daysBetween({ y: 2026, m: 11, d: 30 }, { y: 2027, m: 0, d: 2 })).toBe(3);
  });
  it('starts the week on Monday', () => {
    expect(weekdayMon({ y: 2026, m: 11, d: 28 })).toBe(0);
    expect(weekdayMon({ y: 2026, m: 11, d: 27 })).toBe(6);
  });
  it('describes relative days', () => {
    const t = { y: 2026, m: 11, d: 25 };
    expect(relativeDay(t, t)).toBe('Hoy');
    expect(relativeDay(t, { y: 2026, m: 11, d: 26 })).toBe('Mañana');
    expect(relativeDay(t, { y: 2026, m: 11, d: 28 })).toBe('En 3 días');
    expect(relativeDay(t, { y: 2026, m: 11, d: 20 })).toBe('Hace 5 días');
  });
});

describe('schedule', () => {
  it('moves day 31 to the last day and keeps the original day', () => {
    const s = sub({ day: 31 });
    expect(chargesForMonth([s], { y: 2026, m: 1 })[0].date.d).toBe(28);
    expect(chargesForMonth([s], { y: 2028, m: 1 })[0].date.d).toBe(29);
    expect(chargesForMonth([s], { y: 2026, m: 3 })[0].date.d).toBe(30);
    expect(chargesForMonth([s], { y: 2026, m: 4 })[0].date.d).toBe(31);
    expect(effectiveDay(30, 2026, 1)).toBe(28);
  });
  it('charges yearly subscriptions only in their month', () => {
    const s = sub({ cycle: 'yearly', month: 2, day: 14, amountCents: 4990 });
    expect(chargesForMonth([s], { y: 2026, m: 1 })).toHaveLength(0);
    expect(chargesForMonth([s], { y: 2026, m: 2 })[0].date).toEqual({ y: 2026, m: 2, d: 14 });
    const leap = sub({ cycle: 'yearly', month: 1, day: 29 });
    expect(chargesForMonth([leap], { y: 2027, m: 1 })[0].date.d).toBe(28);
    expect(chargesForMonth([leap], { y: 2028, m: 1 })[0].date.d).toBe(29);
  });
  it('ignores paused subscriptions', () => {
    expect(chargesForMonth([sub({ paused: true })], { y: 2026, m: 0 })).toHaveLength(0);
  });
  it('summarises the current month including today', () => {
    const subs = [sub({ day: 10, amountCents: 500 }), sub({ day: 26, amountCents: 1399 }), sub({ day: 26, amountCents: 1199 }), sub({ day: 30, amountCents: 100 })];
    const s = summarizeMonth(subs, { y: 2026, m: 11 }, { y: 2026, m: 11, d: 26 });
    expect(s.mode).toBe('current');
    expect(s.headlineCents).toBe(1399 + 1199 + 100);
    expect(s.pendingCount).toBe(3);
    expect(s.totalCents).toBe(3198);
    expect(s.listed.map((c) => c.date.d)).toEqual([26, 26, 30]);
    expect(summarizeMonth(subs, { y: 2027, m: 0 }, { y: 2026, m: 11, d: 26 }).mode).toBe('future');
    expect(summarizeMonth(subs, { y: 2026, m: 10 }, { y: 2026, m: 11, d: 26 }).headlineCents).toBe(3198);
  });
  it('finds the next charges across the year boundary', () => {
    const subs = [sub({ name: 'A', day: 3 }), sub({ name: 'B', cycle: 'yearly', month: 5, day: 1 })];
    const n = nextCharges(subs, { y: 2026, m: 11, d: 26 }, 3);
    expect(n.map((c) => `${c.sub.name}${c.date.y}-${c.date.m}-${c.date.d}`)).toEqual(['A2027-0-3', 'A2027-1-3', 'A2027-2-3']);
    expect(nextCharges([], { y: 2026, m: 0, d: 1 }, 3)).toHaveLength(0);
  });
});

describe('stats', () => {
  it('computes recurring, yearly and average figures', () => {
    const subs = [sub({ amountCents: 1000 }), sub({ cycle: 'yearly', amountCents: 12000, month: 3 }), sub({ amountCents: 999, paused: true })];
    const st = computeStats(subs, { y: 2026, m: 11 });
    expect(st.monthlyRecurringCents).toBe(1000);
    expect(st.yearlyEstimateCents).toBe(24000);
    expect(st.averageMonthlyCents).toBe(2000);
    expect(st.activeCount).toBe(2);
    expect(st.forecast).toHaveLength(12);
    expect(st.forecast.reduce((a, f) => a + f.cents, 0)).toBe(24000);
  });
});

describe('backup', () => {
  it('round-trips and validates', () => {
    const data = { version: 1 as const, subscriptions: [sub({ name: 'Netflix', amountCents: 1399 })], settings: DEFAULT_SETTINGS };
    const back = parseBackup(exportBackup(data));
    expect(back.subscriptions[0].name).toBe('Netflix');
    expect(back.subscriptions[0].amountCents).toBe(1399);
    expect(() => parseBackup('nope')).toThrow(BackupError);
    expect(() => parseBackup(JSON.stringify({ subscriptions: [{ name: 'X', amountCents: -1, day: 1 }] }))).toThrow(BackupError);
  });
});
