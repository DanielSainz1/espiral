import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import type { WidgetStyle } from '../lib/types';
import { useStore } from '../state/store';
import { Widget, WIDGET_LABEL, type WidgetSize } from '../widgets/Widgets';
import { Segmented, SectionTitle } from '../components/controls';
import { ScreenHeader } from './ScreenHeader';

export function WidgetsScreen({ onBack, onOpenApp }: { onBack(): void; onOpenApp(): void }) {
  const store = useStore();
  const style = store.data.settings.widgetStyle;
  const subs = store.data.subscriptions;
  const common = { subs, today: store.today, styleName: style, onOpen: onOpenApp };
  const link = (size: WidgetSize) => `${location.pathname}?widget=${size}`;

  return (
    <div className="safe-top safe-x mx-auto w-full max-w-[760px] pb-16">
      <ScreenHeader title="Widgets" onBack={onBack} />
      <div className="px-1 pt-2">
        <h2 className="text-[30px] font-bold tracking-[-0.03em]">Widgets</h2>
        <p className="mt-1 text-[15px] text-ink-2">Con tus datos reales. Toca cualquiera para abrir la app.</p>
      </div>

      <div className="my-6">
        <Segmented<WidgetStyle>
          label="Estilo de los widgets"
          value={style}
          onChange={(widgetStyle) => store.setSettings({ widgetStyle })}
          options={[{ value: 'auto', label: 'Automático' }, { value: 'papel', label: 'Papel' }, { value: 'grafito', label: 'Grafito' }]}
        />
      </div>

      <div className="rounded-[30px] p-4 sm:p-6" style={{ background: 'linear-gradient(160deg, var(--fill-2), var(--fill))' }}>
        <div className="mx-auto grid max-w-[380px] grid-cols-2 gap-4">
          {(['small', 'medium', 'large'] as const).map((size, i) => (
            <motion.div key={size} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.08 } }} className={size === 'small' ? 'col-span-1' : 'col-span-2'}>
              <Widget size={size} {...common} />
              <div className={`mt-2 flex px-1 ${size === 'small' ? 'flex-col items-start gap-0.5' : 'items-center justify-between'}`}>
                <span className="text-[12.5px] font-medium text-ink-2">{WIDGET_LABEL[size]}</span>
                <a href={link(size)} className="flex items-center gap-1 text-[12.5px] font-medium text-accent" aria-label={`Abrir el widget ${WIDGET_LABEL[size]} en una ventana propia`}>
                  Vista widget <ExternalLink size={12} />
                </a>
              </div>
            </motion.div>
          )).flatMap((el, i) =>
            i === 0
              ? [el, (
                  <div key="about" className="col-span-1 flex flex-col justify-center gap-2 px-1 text-[12.5px] leading-snug text-ink-2">
                    <p><strong className="font-semibold text-ink">Pequeño:</strong> pendiente y próximo cargo.</p>
                    <p><strong className="font-semibold text-ink">Mediano:</strong> los tres próximos cargos.</p>
                    <p><strong className="font-semibold text-ink">Grande:</strong> minicalendario del mes.</p>
                  </div>
                )]
              : [el],
          )}
        </div>
      </div>

      <section className="mt-8 px-1">
        <SectionTitle>En la pantalla de inicio</SectionTitle>
        <p className="text-[14.5px] leading-relaxed text-ink-2">
          Instala Espiral desde el navegador («Añadir a pantalla de inicio» en Safari o «Instalar app» en Chrome). La «Vista widget» abre cada tamaño a pantalla completa, ideal para dejarlo fijo en una tableta o en una ventana pequeña del escritorio. Se actualiza solo cuando cambian tus datos.
        </p>
      </section>
    </div>
  );
}
