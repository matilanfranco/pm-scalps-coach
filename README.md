# PM Scalps Coach

Journal de trading para operar futuros (**NQ / ES**) en la sesión PM de Nueva York con metodología **ICT**.
Combina un checklist pre-trade, el registro de cada operación con su contexto de mercado y un historial con estadísticas para encontrar qué setups funcionan de verdad.

Lo construí para uso propio: lo uso todos los días para registrar y revisar mis trades.

<!-- TODO: agregar capturas o un GIF corto: pretrade, registro de trade, historial y stats -->

---

## Qué resuelve

Las planillas genéricas de trading registran *qué* pasó (resultado, RR), pero no *en qué contexto*. Esta app guía el análisis antes de entrar, con preguntas sobre la sesión AM, los sweeps de liquidez, la estructura M15/HTF, el CISD y el SMT. Con esas respuestas **deriva automáticamente la categoría del trade** (continuación o reversal, con o sin sweep). Así el historial puede responder preguntas como:

- ¿Gano más a favor o en contra del HTF?
- ¿Qué tan rentables son los reversals sin sweep comparados con las continuaciones?
- ¿El SMT de entry mejora el winrate?
- ¿En qué franja horaria o día de la semana rindo peor?

## Funcionalidades

**Journal y pretrade**
- Checklist pre-trade en 3 secciones (contexto de apertura → estado de la sesión → update de delivery) que calcula la *dirección operable* y la categoría del trade.
- Registro del trade: instrumento, dirección, resultado, RR con parciales, confluencias (SMT estructural/entry, AMD, vela de confirmación), estado mental, nota y captura del gráfico.
- Cierre de jornada con error y aprendizaje del día.

**Historial**
- KPIs: winrate, net RR, profit factor, RR promedio y expectancy.
- Filtros combinables (resultado, lado, día, rango de fechas, categoría ICT, SMT, setup, texto libre) **sincronizados con la URL**, para compartir o volver a una vista filtrada.
- Resumen semanal, curva de equity (SVG propio, sin librerías) y stats por contexto, dirección, instrumento, horario, alineación HTF y SMT.
- Edición de trades con recálculo automático de la categoría.
- Exportación a **CSV** (todo o solo lo filtrado) para analizar en Excel, pandas o un LLM.

**Otros**
- Autenticación con Supabase (email y contraseña).
- PWA instalable en el celular.
- Diseño responsive: tabla en desktop, cards en mobile.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Lenguaje | TypeScript (strict) |
| Backend | Supabase: Postgres, Auth y Storage para las capturas |
| Estilos | Tailwind CSS 4 + estilos inline con tokens centralizados |
| Tests | Vitest |

## Arquitectura

```
app/
  journal/page.tsx              Pretrade + registro de trades
  journal/history/page.tsx      Historial: solo compone hooks y componentes
  journal/history/[id]/         Detalle de un trade con navegación prev/next
  login/
components/
  history/                      UI del historial en componentes chicos
    theme.ts, ui.tsx              Tokens de color y primitivas (Tag, StatsCard…)
    KpiGrid, HistoryFiltersPanel, TradeList, AnalyticsPanel…
    stats/                        Stats por contexto, HTF, SMT, horario…
    edit/                         Modal de edición (pestañas Trade y Contexto ICT)
  journal/                      UI del journal
hooks/
  useTrades.ts                  Carga y mutaciones de trades (caché + Supabase)
  useHistoryFilters.ts          Estado de filtros ↔ query string
lib/                            Lógica pura, sin React: es lo que está testeado
  helpers.ts                    KPIs, fechas, normalización de resultados
  journalLogic.ts               Derivación de categoría ICT y alineación HTF
  tradeStats.ts                 Agrupaciones: semana, equity, dirección operable
  tradeFilters.ts               Filtros y (de)serialización a URL
  editTradeForm.ts              Formulario de edición ↔ patch de la base
  csv.ts                        Exportación CSV (RFC 4180)
  tradesDb.ts                   Acceso a Supabase (mapeo snake_case ↔ camelCase)
tests/                          Tests unitarios de lib/
```

### Decisiones técnicas

- **Lógica separada de la UI.** Todos los cálculos (KPIs, agrupaciones, filtros, categoría ICT, CSV) son funciones puras en `lib/`. Los componentes solo muestran resultados, y la lógica se testea sin montar React.
- **Stale-while-revalidate.** El historial se dibuja al instante desde una caché en `localStorage` y después se sincroniza con Supabase. Las ediciones y los borrados actualizan la base, el estado y la caché juntos.
- **Estado en la URL.** Los filtros y la página viven en la query string. Al abrir un trade y volver, la vista queda igual, y el detalle recibe la lista filtrada para navegar entre trades con anterior/siguiente.
- **Una sola regla de negocio.** La "dirección operable" (CISD M15 > estructura M15 > dirección AM) está definida en un solo lugar y la usan tanto el pretrade como las estadísticas.
- **Formulario como un único objeto.** El modal de edición usa un solo estado tipado (`EditTradeForm`) con conversiones puras `tradeToForm` / `formToPatch`, en lugar de un `useState` por campo.

## Correrlo localmente

Requisitos: Node 20+ y un proyecto de [Supabase](https://supabase.com).

```bash
git clone https://github.com/matilanfranco/pm-scalps-coach.git
cd pm-scalps-coach
npm install
cp .env.example .env.local   # completar con las credenciales de Supabase
npm run dev
```

La app usa en Supabase:
- una tabla `trades` (los campos están en `lib/tradesDb.ts`), con Row Level Security para que cada usuario vea solo sus trades;
- un bucket de Storage `trade-charts` para las capturas.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm test` | Tests unitarios (Vitest) |
| `npm run typecheck` | Chequeo de tipos |
| `npm run lint` | ESLint |

## Tests

```bash
npm test
```

Cubren la lógica de negocio en `lib/`: KPIs (winrate, profit factor, expectancy, rachas), derivación de la categoría ICT, dirección operable, agrupación semanal y cruce de mes, curva de equity, cada filtro del historial, ida y vuelta filtros ↔ URL (incluidos valores inválidos), escapado de CSV y conversión del formulario de edición.
