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
import { Dock } from './components/Dock';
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
  useApplyTheme(store.data.settings.theme);
  const widget = new URLSearchParams(location.search).get('widget') as WidgetSize | null;

  if (!store.loaded) return <div className="min-h-dvh bg-bg" aria-busy="true" />;
  if (widget === 'small' || widget === 'medium' || widget === 'large') return <StandaloneWidget size={widget} />;
  return (
    <MotionConfig reducedMotion="user">
      <Shell />
    </MotionConfig>
  );
}

function Shell() {
  const store = useStore();
  const ui = useUI();
  const [route, setRoute] = useState<Route>(parseRoute);
  const [ym, setYm] = useState<YM>(() => ({ y: store.today.y, m: store.today.m }));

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

  const setMonth = useCallback((next: YM) => setYm((v) => (compareYM(next, v) === 0 ? v : next)), []);
  const shiftMonth = useCallback((delta: number) => setYm((v) => addMonths(v, delta)), []);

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
      <div id="app-page">
        <AnimatePresence mode="wait" initial={false}>
          <motion.main key={route} initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(6px)' }} transition={{ duration: 0.2 }}>
            {route === 'home' && <Home ym={ym} setMonth={setMonth} shiftMonth={shiftMonth} />}
            {route === 'stats' && <Stats onBack={() => navigate('#/')} />}
            {route === 'widgets' && <WidgetsScreen onBack={() => navigate('#/')} onOpenApp={() => navigate('#/')} />}
          </motion.main>
        </AnimatePresence>
      </div>
      <Dock active={route} onTab={(t) => navigate(t === 'home' ? '#/' : t === 'stats' ? '#/estadisticas' : '#/widgets')} onAdd={() => ui.openForm({ mode: 'new' })} />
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
