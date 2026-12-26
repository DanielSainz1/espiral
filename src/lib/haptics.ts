/** Light haptic tick where supported (Android Chrome). Silently ignored elsewhere. */
export function haptic(ms = 8): void {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    navigator.vibrate?.(ms);
  } catch {
    /* unsupported */
  }
}
