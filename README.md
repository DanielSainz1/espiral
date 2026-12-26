# Espiral

Gestor de suscripciones con un calendario de espiral como protagonista. PWA instalable, sin registro,
sin conexión bancaria y con todos los datos guardados en el dispositivo (IndexedDB).

## Uso

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm test         # cálculos: céntimos, fechas, día 31, bisiestos, anuales, estadísticas, copias
pnpm typecheck
pnpm build && pnpm preview
```

## Estructura

- `src/lib/`: lógica pura y probada (`money`, `dates`, `schedule`, `stats`, `backup`).
- `src/state/`: datos persistentes (`store.tsx`), estado de la interfaz (`ui.tsx`) y tema.
- `src/components/`: calendario de espiral, paneles inferiores, formulario, listas.
- `src/screens/`: inicio, estadísticas y widgets.
- `src/widgets/`: widgets web y el contrato de datos para widgets nativos (ver `docs/WIDGETS.md`).
- `src/data/`: catálogo de servicios, datos de demostración y logotipos.

## Reglas de cálculo

- Todo el dinero en céntimos enteros; formato `es-ES` en euros.
- Un día 29, 30 o 31 se traslada al último día de los meses más cortos sin perder el día original.
- Las suscripciones en pausa no generan cargos.
- Los cargos son previstos según su fecha de renovación, nunca confirmados.

## Logotipos

Los trazados SVG proceden de [Simple Icons](https://simpleicons.org) (CC0) y se guardan en local
(`src/data/brandPaths.ts`, generado con `scripts/extract-icons.cjs`). Las marcas pertenecen a sus
propietarios; antes de publicar comercialmente conviene revisar las directrices de cada marca.
Disney+ no tiene un trazado disponible y usa un monograma.
