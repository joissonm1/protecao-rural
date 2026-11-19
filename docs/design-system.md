# Design system

Fonte: `design/screens/DS-Fundamentos.dc.html` (v0.1, 12/11/2026). Tokens em `src/app/globals.css` (`@theme`).
Cores base extraídas dos slides do hackathon. Confirmar com o manual da NOSSA antes da entrega e mudar só em `globals.css`.

## Cores (classes Tailwind)
| Uso | Classe | Hex |
|---|---|---|
| Marca | `primary` · `primary-hover` · `primary-tint` | #003573 · #002A5C · #DBE7F6 |
| Landing (fundos escuros) | `primary-deep` · `primary-ink` · `text-on-dark` | #00183A · #00112B · #C9D8EE |
| Verde Hackathon | `accent` | #00C800 |
| Verde Massango | `secondary` | #2F6B3A |
| Fundo · superfície | `bg` · `surface` · `surface-muted` | #F3F8FB · #FFFFFF · #F8FAFC |
| Bordas | `border` · `border-subtle` | #D5DEE8 · #EDF1F5 |
| Texto | `text` · `text-2` · `text-3` · `text-nav` | #1F3047 · #5B6676 · #7A8594 · #3A4A5E |
| Sucesso | `success` · `success-bg` · `success-fg` | #12803C · #E3FAE5 · #0B5A2A |
| Aviso | `warning` · `warning-bg` · `warning-fg` | #B54708 · #FEF3E2 · #7A2E05 |
| Erro | `error` · `error-bg` · `error-fg` | #B42318 · #FDECEA · #7A1A12 |
| Informação | `info` · `info-bg` · `info-fg` | #1D63C7 · #E8F1FC · #173E7A |
| Gráficos | `chart-rain` · `chart-normal` (só tracejado) | #2B7BD8 · #8A97A8 |

Proporção: 70% neutros · 20% azul · 10% verdes e semânticas.

## Regras
- Nunca usar `accent` (#00C800) como texto sobre branco. Só sobre azul.
- Mostrar sempre estados com ícone e palavra: usar `StatusBadge`.
- Pôr a `DemoBand` (faixa listrada âmbar) no topo de todas as telas do portal. O `AppShell` já a inclui.
- Não usar sombras em cartões, excepto nos cartões do portal, que são `soft` por defeito (`shadow-card`, decisão 98). `shadow-overlay` só em modal e popover.

## Tipografia
- Títulos: Plus Jakarta Sans (`font-display`, automático em h1–h4). Texto: Inter (`font-sans`).
- `text-page-title` 28 (h1 do portal) · `text-section` 18 (título de cartão) · `text-h2` 24 · `text-display` 44.
- `text-body` 15 · `text-small` 13 · `text-caption` 12 · `label-caps` (12, 600, maiúsculas).
- Números: `tabular` + `font-extrabold`, `text-number` 28.

## Espaço, forma, toque
- Espaçamento: escala 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 (`--spacing: 4px`).
- Raios: `rounded-panel` 24 (variante `soft`) · `rounded-tile` 14 (pastilha de ícone) · `rounded-card` 12 · `rounded-control` 10 (botões, inputs) · `rounded-nav` 8 (menu) · `rounded-chip` 999.
- Toque no portal ≥ 40 px: `Button size="sm"` 40, `md` 48. Inputs 48.
- Grelha até 1280 px (`max-w-portal`). Sidebar 220–248 px. Conteúdo com padding 28/32/48 e gap 22.
- Foco: outline 2 px `info`, offset 2.
- Ícones: lucide-react, traço 1,75.

## Componentes
| Componente | Onde | Telas |
|---|---|---|
| `Button` (primary, secondary, tertiary, danger; md, sm, icon) | `ui/button` | todas |
| `Badge` (ok, warn, err, info, neu, gray; sm, md, lg) | `ui/badge` | G2–G9, O1, O2 |
| `Card` · `CardHeader` · `CardTitle` · `CardContent` | `ui/card` | todas |
| `Input` · `Select` · `Textarea` · `Field` | `ui/input`, `ui/field` | G1, G3, G4, G8, G9, O2 |
| `Alert` (info, warn, err, ok) | `ui/alert` | G1, G3, G6, G8, G9, O2 |
| `Table` · `THead` · `TBody` · `TR` · `TH` · `TD` | `ui/table` | G2, G4, G6, G7, G8, O1 |
| `Dialog` (+ `DialogTrigger`, `DialogClose`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogFooter`) | `ui/dialog` | G2 (RN-54) |
| `AppShell` · `Sidebar` · `DemoBand` | `shared/app-shell` | G2–G9, O1, O2 |
| `BrandMark` (logótipo; `inverse` para fundo azul) | `shared/brand` | G1, Sidebar |
| `PageHeader` (breadcrumb + h1 + acções) | `shared/page-header` | G2–G9, O1, O2 |
| `StatCard` | `shared/stat-card` | G2, G6 |
| `StatusBadge` | `shared/status-badge` | G2, G4–G7, O1 |
| `RuleTag` · `HashText` | `shared/rule-tag` | G2, G5, G7, G8, O2 |
| `Pagination` | `shared/pagination` | G4, lista de sinistros |
| `SearchField` (pesquisa com debounce, para o URL) | `shared/search-field` | G4, lista de sinistros |
| `ClaimsTable` (com `selectHref` para o painel) | `shared/claims-table` | G2, lista de sinistros (G5) |
| `RainChart` (Recharts; limiares, rótulos das séries e `markers` opcionais) · `DecisionOptions` | `domain/rain-chart`, `domain/decision-options` | G2, G7 · O2, modal RN-54 |
| `SourceEvidenceCard` (fonte, mm, dias válidos, hash, resultado) · `Timeline` (data, estado, texto, RN-xx; `{status}` no texto vira selo de estado) | `domain/source-evidence-card`, `domain/timeline` | G4 (Timeline), G5 · O2 (ambos) |
| `PayoutCurve` (SVG) + cálculo em `domain/payout.ts` (`payoutKz`, `payoutPct`, `payoutFormula`) | `domain/payout-curve` | G3 (selo "Ilustrativa" nos escalões; `steps` da versão) |
| `StatusBadge kind="version"` (Rascunho, Em vigor, Arquivada) | `shared/status-badge` | G3 |

Específicos de tela: `features/auth/login-carousel` (carrossel do G1, decisão 40), `features/exceptions/*` (O1 e O2: `exceptions-screen`, `case-screen`, `decision-form`, `reason-chips`, `Tabs` em chips do filtro "Motivo" — decisões 12 e 36), `features/claims/claim-detail` (painel e página do G5), `features/demo/*` (G9), `features/payments/payments-screen` (G6), `features/sources/*` (G7, `SourceCard`), `features/audit/audit-screen` (G8). Sem componentes partilhados novos nas telas G6–G8.

Fora do DS: `lib/use-list-params.ts` (filtros, página e selecção nos search params), `lib/csv.ts` e `domain/payout.ts` (cálculo, sem UI).

Criar componentes novos em `components/shared` só quando se repetem em 2 ou mais telas. Os outros vão para `src/features/<módulo>/`.
