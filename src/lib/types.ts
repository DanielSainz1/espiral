export type Cycle = 'monthly' | 'yearly';
export type Category = 'video' | 'musica' | 'nube' | 'ia' | 'software' | 'juegos' | 'deporte' | 'finanzas' | 'otros';
export type ThemePref = 'system' | 'light' | 'dark';
export type WidgetStyle = 'auto' | 'papel' | 'grafito';

export interface Subscription {
  id: string;
  name: string;
  amountCents: number;
  cycle: Cycle;
  /** Renewal day 1-31. Clamped to the last day in shorter months; the original day is kept. */
  day: number;
  /** Renewal month 0-11 (only for yearly). */
  month: number;
  /** Catalog service id, when the subscription matches a known service. */
  serviceId?: string;
  /** Show the brand logo (true) or a monogram (false). */
  useLogo: boolean;
  color: string;
  category: Category;
  paused: boolean;
  demo?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  theme: ThemePref;
  widgetStyle: WidgetStyle;
  onboarded: boolean;
}

export interface AppData {
  version: 1;
  subscriptions: Subscription[];
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = { theme: 'system', widgetStyle: 'auto', onboarded: false };
