import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildScriptablePayload } from './scriptable';
import { CATALOG } from '../data/catalog';
import type { Subscription } from '../lib/types';

// Load the Scriptable script in Node: its main() only runs inside Scriptable.
const code = readFileSync(new URL('./scriptable/Espiral.js', import.meta.url), 'utf8');
const mod: { exports: Record<string, (...a: never[]) => unknown> } = { exports: {} };
new Function('module', code)(mod);
const W = mod.exports as unknown as {
  chargesForMonth(subs: unknown[], y: number, m: number): { d: number }[];
  nextCharges(subs: unknown[], today: object, n: number): { d: number; m: number; y: number }[];
  pendingThisMonth(subs: unknown[], today: object): { cents: number; count: number };
  formatCents(c: number): string;
  relativeDay(t: object, c: object): string;
  parsePayload(t: string): { subs: unknown[] };
};

const sub = (p: Partial<Subscription>): Subscription => ({
  id: 'x', name: 'Netflix', amountCents: 1399, cycle: 'monthly', day: 31, month: 0, serviceId: 'netflix', useLogo: true,
  color: '#E50914', category: 'video', paused: false, createdAt: 0, updatedAt: 0, ...p,
});

describe('scriptable widget script', () => {
  it('matches the app rules for short months, yearly and paused', () => {
    const s = [{ cycle: 'monthly', day: 31, amountCents: 1000, paused: false }, { cycle: 'yearly', month: 1, day: 29, amountCents: 5000, paused: false }, { cycle: 'monthly', day: 5, amountCents: 1, paused: true }];
    expect(W.chargesForMonth(s, 2027, 1).map((c) => c.d)).toEqual([28, 28]);
    expect(W.chargesForMonth(s, 2028, 1).map((c) => c.d)).toEqual([29, 29]);
    expect(W.chargesForMonth(s, 2026, 3).map((c) => c.d)).toEqual([30]);
  });
  it('computes pending (including today) and next charges across the year', () => {
    const s = [{ cycle: 'monthly', day: 26, amountCents: 1399, paused: false }, { cycle: 'monthly', day: 3, amountCents: 999, paused: false }];
    const today = { y: 2026, m: 11, d: 26 };
    expect(W.pendingThisMonth(s, today)).toMatchObject({ cents: 1399, count: 1 });
    expect(W.nextCharges(s, today, 3).map((c) => `${c.y}-${c.m}-${c.d}`)).toEqual(['2026-11-26', '2027-0-3', '2027-0-26']);
    expect(W.relativeDay(today, { y: 2026, m: 11, d: 27 })).toBe('Mañana');
  });
  it('formats euros like the app', () => {
    expect(W.formatCents(12784)).toBe('127,84 €');
    expect(W.formatCents(123456)).toBe('1234,56 €');
    expect(W.formatCents(1234567)).toBe('12.345,67 €');
  });
  it('reads the payload the app produces', () => {
    const json = buildScriptablePayload([sub({}), sub({ name: 'Gimnasio Zen', serviceId: undefined, useLogo: false, color: '#F5F5F0' })], 'https://x.test/espiral/');
    const data = W.parsePayload(json) as { subs: { logo?: string; mono?: string; fg?: string }[] };
    expect(data.subs[0].logo).toBe('logos/netflix.png');
    expect(data.subs[1]).toMatchObject({ mono: 'GZ', fg: '#1C1A17' });
    expect(() => W.parsePayload('{"app":"other"}')).toThrow();
  });
  it('has a PNG logo for every catalog service', () => {
    for (const s of CATALOG) expect(() => readFileSync(new URL(`../../public/logos/${s.id}.png`, import.meta.url))).not.toThrow();
  });
});
