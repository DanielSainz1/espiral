import { NavBar } from '../components/Header';
import { useUI } from '../state/ui';

export function ScreenHeader({ title }: { title: string; onBack?(): void }) {
  const ui = useUI();
  return <NavBar title={title} onManage={() => ui.openSheet('manage')} onSettings={() => ui.openSheet('settings')} />;
}
