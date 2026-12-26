import { SERVICE_BY_ID } from '../data/catalog';
import type { Subscription } from '../lib/types';
import { initials } from '../lib/initials';

export const SCRIPTABLE_APP_URL = 'https://apps.apple.com/app/scriptable/id1405459188';
export const SCRIPTABLE_RUN_URL = 'scriptable:///run/Espiral';

function readableOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  return lum > 0.62 ? '#1C1A17' : '#FFFFFF';
}

/** Data handed to the Scriptable widget through the clipboard. Only what the widget needs. */
export function buildScriptablePayload(subs: Subscription[], base: string): string {
  return JSON.stringify({
    app: 'espiral-widget',
    v: 1,
    base,
    exportedAt: new Date().toISOString(),
    subs: subs.map((s) => {
      const service = s.serviceId ? SERVICE_BY_ID.get(s.serviceId) : undefined;
      const logo = s.useLogo && service ? `logos/${service.id}.png` : undefined;
      return {
        name: s.name,
        amountCents: s.amountCents,
        cycle: s.cycle,
        day: s.day,
        month: s.month,
        paused: s.paused,
        logo,
        mono: logo ? undefined : initials(s.name),
        bg: logo ? undefined : s.color,
        fg: logo ? undefined : readableOn(s.color),
      };
    }),
  });
}
