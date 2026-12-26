/** Calendar dates as plain values (no time zone surprises). month is 0-11. */
export interface YMD { y: number; m: number; d: number }
export interface YM { y: number; m: number }

export function daysInMonth(y: number, m: number): number {
  return new Date(y, m + 1, 0).getDate();
}

export function isLeapYear(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

export function todayYMD(now = new Date()): YMD {
  return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
}

export function addMonths({ y, m }: YM, n: number): YM {
  const t = y * 12 + m + n;
  return { y: Math.floor(t / 12), m: ((t % 12) + 12) % 12 };
}

export function compareYM(a: YM, b: YM): number {
  return a.y * 12 + a.m - (b.y * 12 + b.m);
}

export function compareYMD(a: YMD, b: YMD): number {
  return compareYM(a, b) || a.d - b.d;
}

export function sameYMD(a: YMD, b: YMD): boolean {
  return compareYMD(a, b) === 0;
}

function toUTC({ y, m, d }: YMD): number {
  return Date.UTC(y, m, d);
}

/** Whole days from a to b (b - a). */
export function daysBetween(a: YMD, b: YMD): number {
  return Math.round((toUTC(b) - toUTC(a)) / 86_400_000);
}

/** Monday = 0 … Sunday = 6. */
export function weekdayMon(date: YMD): number {
  return (new Date(date.y, date.m, date.d).getDay() + 6) % 7;
}

export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
export const WEEKDAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const WEEKDAY_INITIALS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "26 de diciembre" (adds the year when it differs from the reference year). */
export function formatDayMonth(date: YMD, refYear?: number): string {
  const base = `${date.d} de ${MONTHS[date.m]}`;
  return refYear !== undefined && refYear !== date.y ? `${base} de ${date.y}` : base;
}

/** Like formatDayMonth, but omits the year for dates within the next ~11 months of `today`. */
export function formatUpcoming(date: YMD, today: YMD): string {
  const base = `${date.d} de ${MONTHS[date.m]}`;
  return date.y === today.y || Math.abs(daysBetween(today, date)) < 330 ? base : `${base} de ${date.y}`;
}

/** "Sábado, 26 de diciembre" */
export function formatLongDate(date: YMD, refYear?: number): string {
  return `${capitalize(WEEKDAYS[weekdayMon(date)])}, ${formatDayMonth(date, refYear)}`;
}

/** "Hoy", "Mañana", "En 3 días", "Ayer", "Hace 4 días". */
export function relativeDay(today: YMD, date: YMD): string {
  const n = daysBetween(today, date);
  if (n === 0) return 'Hoy';
  if (n === 1) return 'Mañana';
  if (n === -1) return 'Ayer';
  if (n > 1) return `En ${n} días`;
  return `Hace ${-n} días`;
}
