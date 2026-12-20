# 04 · Convenções

Regras para quem escreve código ou texto no front. As regras completas, que não se negoceiam, estão em [`../CLAUDE.md`](../CLAUDE.md). Este documento resume-as e substitui o antigo `conventions.md` (arquivo).

## 1. Produto e dados

- **Nenhum valor do produto no código.** Limites, janela, capital, taxa, subsídio, cultura, região e direcção do risco vêm da API (`/products/active`, `/quotes`, `/policies/{id}`).
- **Textos por direcção do risco.** Nunca escrever «se chover menos de…» à mão: usar `src/lib/copy/direction.ts`, que escolhe «abaixo» ou «acima» a partir de `SECA`, `EXCESSO` ou `AMBOS`.
- **Indicador não é decisão.** Durante a época: «até hoje choveu X mm; o limite é T mm». «Vai receber Y Kz» só depois de a API decidir. A única previsão é o bloco «Previsão», sempre com essa etiqueta e o aviso de que o pagamento sai da chuva medida.
- **Duas camadas (RN-89).** Frase simples (`summary`) e «Ver cálculo» (`calculation`), as duas vindas da API.
- **Dados fictícios marcados.** Pessoas, telefones e apólices são de demonstração; nunca apresentados como estatísticas da NOSSA.
- **Dados licenciados.** Séries brutas do INAMET nunca no código, em páginas públicas ou em exemplos (licença só para o desafio). Os resumos já tratados por estação (acumulado anual e média mensal) estão em `src/data/datasets` e só aparecem no G2, para o Gestor (decisão 199).

## 2. Formatação

| O quê | Regra | Função |
|---|---|---|
| Dinheiro | Kz inteiros, arredondados por defeito, espaço fino nos milhares: `5 160 Kz` | `formatKz` |
| Chuva | 1 casa decimal, vírgula: `552,8 mm` | `formatMm` |
| Datas | UTC na API; na UI em hora de Angola, `dd/mm/aaaa` | `formatDate`, `formatDateTime` |
| Números | `tabular-nums` | classe `tabular` |

## 3. Língua

- Português de Angola com a grafia da equipa: protecção, activação, actividade, excepção, acção, actualização.
- Com o agricultor: «você», frases curtas.
- Vocabulário: lavra, prémio, capital seguro, apólice, indemnização, adiantamento, patrocinador, cooperativa; **limite** para o agricultor e **limiar de activação** no portal; níveis leve, moderada, severa, máxima.
- **Proibido no ecrã do agricultor** (web, app, USSD, SMS): «limiar», «indicador», «sinistro», «evento». E também «medir a chuva»: o agricultor não mede nada; o seguro usa a chuva da estação da zona.
- Sem travessões no texto da UI (D-030); a API pode trazê-los e o front troca-os por « · ».

## 4. Interface e acessibilidade

- Contraste AA (texto ≥ 4,5:1, gráficos ≥ 3:1); foco visível de 2 px `#1D63C7`.
- Estados sempre com ícone e palavra, nunca só cor.
- Áreas de toque ≥ 48 px no agricultor, ≥ 40 px no portal.
- `<button>`, `<a href>` e `<label>` reais; `aria-label` em botões só com ícone; gráficos com `role="img"` ou texto equivalente.
- Animações ≤ 0,45 s, sem ciclos, desligadas com `prefers-reduced-motion`.
- Sem gradientes, botões pílula, emojis como ícones, contadores animados, avaliações ou métricas inventadas.
- Ícones `lucide-react` / `lucide-react-native`, traço 1,75.

## 5. Código

- TypeScript estrito; sem `any` novo.
- Ecrãs usam hooks de `@/lib/api` (ver [03](03-camada-de-dados.md)).
- Componentes partilhados primeiro: procurar em `src/components/ui` e `src/components/shared` antes de criar.
- Cada ecrã refere o seu código (C3, G5…) e as regras RN-xx num comentário curto.
- Cada mudança de comportamento ganha uma linha em `docs/decisoes.md`; mudanças de produto em `docs/DECISIONS.md`.
- Antes de publicar: `npm run typecheck`, `npm run lint`, `npm test` e, na app, `cd mobile && npm run typecheck`.
- Ramos `feat/<código>`; `main` sempre a funcionar.
