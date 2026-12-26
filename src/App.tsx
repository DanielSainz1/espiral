import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { addMonths, compareYM, type YM } from './lib/dates';
import { useStore } from './state/store';
import { useUI } from './state/ui';
import { useApplyTheme } from './state/theme';
import { Home } from './screens/Home';
import { Stats } from './screens/Stats';
import { WidgetsScreen } from './screens/WidgetsScreen';
import { SubscriptionFormSheet } from './components/SubscriptionForm';
import { ManageSheet } from './components/ManageSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { Toast } from './components/Toast';
import { Onboarding } from './components/Onboarding';
import { Widget, type WidgetSize } from './widgets/Widgets';

type Route = 'home' | 'stats' | 'widgets';

function parseRoute(): Route {
  const h = location.hash;
  if (h.startsWith('#/estadisticas')) return 'stats';
  if (h.startsWith('#/widgets')) return 'widgets';
  return 'home';
}

export function App() {
  const store = useStore();
  const resolved = useApplyTheme(store.data.settings.theme);
  const widget = new URLSearchParams(location.search).get('widget') as WidgetSize | null;

  if (!store.loaded) return <div className="min-h-dvh bg-bg" aria-busy="true" />;
  if (widget === 'small' || widget === 'medium' || widget === 'large') return <StandaloneWidget size={widget} />;
  return (
    <MotionConfig reducedMotion="user">
      <Shell resolvedTheme={resolved} />
    </MotionConfig>
  );
}

function Shell({ resolvedTheme }: { resolvedTheme: 'light' | 'dark' }) {
  const store = useStore();
  const ui = useUI();
  const [route, setRoute] = useState<Route>(parseRoute);
  const [view, setView] = useState<{ ym: YM; dir: number }>(() => ({ ym: { y: store.today.y, m: store.today.m }, dir: 0 }));

  useEffect(() => {
    const on = () => setRoute(parseRoute());
    window.addEventListener('hashchange', on);
    if (location.hash.startsWith('#/nueva')) {
      ui.openForm({ mode: 'new' });
      history.replaceState(null, '', location.pathname);
    }
    return () => window.removeEventListener('hashchange', on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigate = useCallback((r: string) => {
    if (r === '#/' || r === '') {
      if (location.hash) history.pushState(null, '', location.pathname);
      setRoute('home');
    } else location.hash = r;
    window.scrollTo({ top: 0 });
  }, []);

  const setMonth = useCallback((ym: YM) => setView((v) => ({ ym, dir: compareYM(ym, v.ym) })), []);
  const shiftMonth = useCallback((delta: number) => setView((v) => ({ ym: addMonths(v.ym, delta), dir: delta })), []);

  // Desktop: arrow keys flip months when nothing is open.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (route !== 'home' || ui.form || ui.day || ui.sheet) return;
      const t = e.target as HTMLElement;
      if (t.closest('input,textarea,select,[role="dialog"]')) return;
      if (e.key === 'ArrowLeft') shiftMonth(-1);
      if (e.key === 'ArrowRight') shiftMonth(1);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [route, ui.form, ui.day, ui.sheet, shiftMonth]);

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={route} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
          {route === 'home' && <Home ym={view.ym} dir={view.dir} setMonth={setMonth} shiftMonth={shiftMonth} resolvedTheme={resolvedTheme} navigate={navigate} />}
          {route === 'stats' && <Stats onBack={() => navigate('#/')} />}
          {route === 'widgets' && <WidgetsScreen onBack={() => navigate('#/')} onOpenApp={() => navigate('#/')} />}
        </motion.main>
      </AnimatePresence>
      <ManageSheet />
      <SettingsSheet navigate={navigate} />
      <SubscriptionFormSheet />
      <Toast />
      <Onboarding />
    </>
  );
}

function StandaloneWidget({ size }: { size: WidgetSize }) {
  const store = useStore();
  const max = size === 'small' ? 'max-w-[220px]' : 'max-w-[440px]';
  return (
    <main className="safe-x grid min-h-dvh place-items-center bg-bg py-6">
      <div className={`w-full ${max}`}>
        <Widget size={size} subs={store.data.subscriptions} today={store.today} styleName={store.data.settings.widgetStyle} onOpen={() => location.assign(location.pathname)} />
      </div>
    </main>
  );
}
