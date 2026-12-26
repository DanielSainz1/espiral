import type { Subscription } from '../lib/types';
import { SERVICE_BY_ID } from './catalog';
import { newId } from '../lib/id';

type DemoSpec = [serviceId: string, euros: number, day: number, cycle?: 'monthly' | 'yearly', month?: number];

/** Realistic Spanish prices (labelled as demo data in the UI). */
const SPECS: DemoSpec[] = [
  ['netflix', 13.99, 27],
  ['spotify', 11.99, 28],
  ['amazon-prime', 49.9, 14, 'yearly', 2],
  ['disney-plus', 9.99, 3],
  ['hbo-max', 9.99, 9],
  ['youtube-premium', 13.99, 18],
  ['icloud', 2.99, 1],
  ['chatgpt', 23.0, 12],
  ['claude', 18.0, 12],
  ['microsoft-365', 99.0, 21, 'yearly', 9],
  ['playstation-plus', 71.99, 6, 'yearly', 5],
  ['dazn', 29.99, 31],
  ['canva', 11.99, 31],
  ['google-one', 1.99, 24],
];

export function buildDemoSubscriptions(now = Date.now()): Subscription[] {
  return SPECS.map(([serviceId, euros, day, cycle = 'monthly', month = 0], i) => {
    const s = SERVICE_BY_ID.get(serviceId)!;
    return {
      id: newId(),
      name: s.name,
      amountCents: Math.round(euros * 100),
      cycle,
      day,
      month,
      serviceId,
      useLogo: true,
      color: s.color,
      category: s.category,
      paused: false,
      demo: true,
      createdAt: now + i,
      updatedAt: now + i,
    };
  });
}
