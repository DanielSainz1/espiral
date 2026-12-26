import { memo } from 'react';
import { BRAND_PATHS } from '../data/brandPaths';
import { SERVICE_BY_ID } from '../data/catalog';
import type { Subscription } from '../lib/types';

interface Props {
  serviceId?: string;
  name: string;
  color: string;
  useLogo?: boolean;
  size?: number;
  className?: string;
  /** Ring that separates stacked icons. */
  ring?: boolean;
}

function readableOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum > 0.62 ? '#1c1a17' : '#ffffff';
}

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  const first = words[0];
  if (first.length <= 3 && /[A-Z0-9+]/.test(first) && words.length === 1) return first.slice(0, 2);
  return (words[0][0] + (words[1]?.[0] ?? '')).toUpperCase();
}

/** App-icon style tile: official brand mark when available, refined monogram otherwise. */
export const ServiceIcon = memo(function ServiceIcon({ serviceId, name, color, useLogo = true, size = 40, className = '', ring }: Props) {
  const service = serviceId ? SERVICE_BY_ID.get(serviceId) : undefined;
  const path = useLogo && service?.logo ? BRAND_PATHS[service.logo] : undefined;
  const radius = size * 0.28;
  const style: React.CSSProperties = {
    width: size,
    height: size,
    borderRadius: radius,
    boxShadow: ring ? `0 0 0 ${Math.max(1.5, size / 14)}px var(--paper)` : 'inset 0 0 0 0.5px var(--icon-edge)',
  };
  if (path && service) {
    return (
      <span className={`inline-grid shrink-0 place-items-center overflow-hidden ${className}`} style={{ ...style, background: service.bg }} aria-hidden>
        <svg viewBox="0 0 24 24" width={size * 0.58} height={size * 0.58} fill={service.fg}>
          <path d={path} />
        </svg>
      </span>
    );
  }
  const bg = useLogo && service && !service.logo ? service.bg : color;
  const label = useLogo && service?.monogram ? service.monogram : initials(name);
  return (
    <span
      className={`inline-grid shrink-0 place-items-center overflow-hidden font-semibold tracking-[-0.02em] ${className}`}
      style={{ ...style, background: bg, color: readableOn(bg), fontSize: size * (label.length > 1 ? 0.38 : 0.46) }}
      aria-hidden
    >
      {label}
    </span>
  );
});

export function SubIcon({ sub, size, ring, className }: { sub: Subscription; size?: number; ring?: boolean; className?: string }) {
  return <ServiceIcon serviceId={sub.serviceId} name={sub.name} color={sub.color} useLogo={sub.useLogo} size={size} ring={ring} className={className} />;
}
