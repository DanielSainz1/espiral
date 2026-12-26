/** All money is handled as integer cents. Formatting is es-ES / EUR. */
const fmt = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

export function formatCents(cents: number): string {
  return fmt.format(Math.round(cents) / 100);
}

/** Splits "1.234,56 €" into integer part and the rest (",56 €") for typographic emphasis. */
export function formatCentsParts(cents: number): { main: string; rest: string } {
  const parts = fmt.formatToParts(Math.round(cents) / 100);
  let main = '';
  let rest = '';
  let afterDecimal = false;
  for (const p of parts) {
    if (p.type === 'decimal') afterDecimal = true;
    if (afterDecimal || p.type === 'currency' || p.type === 'literal') rest += p.value;
    else main += p.value;
  }
  return { main, rest: rest.replace(/^\s+/, '') };
}

export const MAX_CENTS = 100_000_00;

/**
 * Parses user input like "13,99", "13.99", "1.234,56", "1234.5" or "9 €" into cents.
 * Returns null when the input is not a valid positive amount.
 */
export function parseEuroToCents(input: string): number | null {
  let s = input.replace(/[€\s ]/g, '');
  if (!s) return null;
  if (!/^[\d.,]+$/.test(s)) return null;
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  let decimalSep: ',' | '.' | null = null;
  if (lastComma >= 0 && lastDot >= 0) decimalSep = lastComma > lastDot ? ',' : '.';
  else if (lastComma >= 0) decimalSep = s.length - lastComma - 1 <= 2 ? ',' : null;
  else if (lastDot >= 0) decimalSep = s.length - lastDot - 1 <= 2 && s.split('.').length === 2 ? '.' : null;
  let intPart = s;
  let decPart = '';
  if (decimalSep) {
    const idx = s.lastIndexOf(decimalSep);
    intPart = s.slice(0, idx);
    decPart = s.slice(idx + 1);
  }
  intPart = intPart.replace(/[.,]/g, '');
  if (decPart && !/^\d{1,2}$/.test(decPart)) return null;
  if (!intPart && !decPart) return null;
  const cents = Number(intPart || '0') * 100 + Number(decPart.padEnd(2, '0') || '0');
  if (!Number.isFinite(cents) || cents <= 0 || cents > MAX_CENTS) return null;
  return cents;
}

/** Formats cents for an input field: 1399 -> "13,99". */
export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',');
}
