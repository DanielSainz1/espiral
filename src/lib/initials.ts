/** Monogram for services without a logo: "Gimnasio Zen" → "GZ", "HBO" → "HB". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  const first = words[0];
  if (first.length <= 3 && /[A-Z0-9+]/.test(first) && words.length === 1) return first.slice(0, 2);
  return (words[0][0] + (words[1]?.[0] ?? '')).toUpperCase();
}
