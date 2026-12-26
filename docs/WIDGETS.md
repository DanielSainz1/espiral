# Widgets nativos (iOS y Android)

La versión web de los widgets ya funciona (`/#/widgets` y `/?widget=small|medium|large`).
Los widgets de la pantalla de inicio necesitan una app nativa ligera; la arquitectura ya está preparada.

## Contrato de datos

`src/widgets/snapshot.ts` define `WidgetSnapshot` (esquema 1): importe pendiente del mes, los tres
próximos cargos (nombre, color, fecha, importe en céntimos y texto ya formateado en es-ES) y las marcas
del minicalendario (día → colores). La app lo regenera y guarda en IndexedDB
(`espiral:widget-snapshot:v1`) cada vez que cambian los datos. Los widgets nativos solo leen este JSON:
no recalculan nada, así que no hay riesgo de que muestren cifras distintas a la app.

## Integración propuesta

1. Envolver la PWA con **Capacitor** (`@capacitor/ios`, `@capacitor/android`); el código web no cambia.
2. Añadir un plugin mínimo `WidgetBridge.setSnapshot(json)` y llamarlo desde `store.tsx` justo donde
   se guarda el snapshot.
3. **iOS (WidgetKit + SwiftUI):** el plugin escribe el JSON en un *App Group* compartido
   (`UserDefaults(suiteName:)`) y llama a `WidgetCenter.shared.reloadAllTimelines()`. El
   `TimelineProvider` decodifica `WidgetSnapshot` y programa una entrada a medianoche para que «Hoy» y
   «Mañana» se actualicen. Familias: `.systemSmall`, `.systemMedium`, `.systemLarge`. `widgetURL`
   abre la app.
4. **Android (Jetpack Glance):** el plugin guarda el JSON en `DataStore` y llama a
   `GlanceAppWidget.updateAll()`. Tamaños 2×2, 4×2 y 4×4 con `SizeMode.Responsive`; un
   `actionStartActivity` abre la app.
5. Logotipos: exportar los mismos trazados de `src/data/brandPaths.ts` a assets vectoriales
   (SF Symbols personalizados en iOS, VectorDrawable en Android).

## Widget real en iPhone hoy: Scriptable

Sin app nativa, el widget de pantalla de inicio funciona con la app gratuita **Scriptable**:

- `src/widgets/scriptable/Espiral.js`: el script del widget (pequeño, mediano y grande con el calendario).
  Calcula las fechas cada día con las mismas reglas que la app (probadas en `scriptable.test.ts`).
- `src/widgets/scriptable.ts`: los datos que la app copia al portapapeles al pulsar «Conectar datos»;
  la app abre `scriptable:///run/Espiral` y el script los guarda en el iPhone.
- `public/logos/*.png`: logotipos en PNG (Scriptable no dibuja SVG), generados con `pnpm logos`.
  El script los descarga una vez y los guarda en caché.
- La configuración paso a paso está en la pantalla Widgets de la app.
