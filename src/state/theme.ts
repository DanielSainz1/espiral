import { useEffect, useState } from 'react';
import type { ThemePref } from '../lib/types';

const mq = () => window.matchMedia('(prefers-color-scheme: dark)');

/** Applies the theme to <html data-theme>, follows the OS when set to "system". */
export function useApplyTheme(pref: ThemePref): 'light' | 'dark' {
  const [systemDark, setSystemDark] = useState(() => mq().matches);
  useEffect(() => {
    const m = mq();
    const on = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  const resolved = pref === 'system' ? (systemDark ? 'dark' : 'light') : pref;
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.theme === resolved) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce && root.dataset.theme) {
      root.classList.add('theme-transition');
      window.setTimeout(() => root.classList.remove('theme-transition'), 450);
    }
    root.dataset.theme = resolved;
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', resolved === 'dark' ? '#131211' : '#F3EFE8'));
  }, [resolved]);
  return resolved;
}
