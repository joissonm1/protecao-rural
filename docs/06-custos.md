# 06 · Custos e serviços

Quanto custa o sistema inteiro: o front (este repositório) e, resumido, o backend. O detalhe do backend está no doc 13 do backend: [`13-custos-e-operacao-backend.md`](https://github.com/pgaspar0/protecao-rural-backend/blob/master/docs/13-custos-e-operacao-backend.md).

Revisto a 20/12/2026. Valores em USD, sem impostos. Coluna «Estado»:
- **confirmado** = o que a equipa paga hoje;
- **preço público** = tabela do fornecedor consultada a 20/12/2026, por confirmar na contratação;
- **a confirmar** = sem valor ainda.

## 1. Hoje: protótipo do hackathon

| Item | Parte | Para quê | Custo | Estado |
|---|---|---|---|---|
| Vercel Hobby | Front | Alojar a web | 0 | confirmado |
| GitHub | Front e back | Repositórios | 0 | confirmado |
| Conta Apple gratuita + Xcode | Front | Instalar a app em aparelhos da equipa | 0 | confirmado |
| Expo (sem EAS) | Front | A app compila localmente no Xcode | 0 | confirmado |
| OpenStreetMap | Front | Mosaicos do mapa da lavra | 0 | confirmado (uso leve, dentro da política de uso) |
| Fontes e ícones | Front | Bricolage Grotesque, Atkinson Hyperlegible (OFL), Lucide (ISC), incluídos no projecto | 0 | confirmado |
| VPS Contabo + Coolify | Back | API, PostgreSQL/PostGIS, deploy | 12/mês | confirmado |
| sslip.io, Let's Encrypt | Back | Nome e certificado da API | 0 | confirmado |
| Resend | Back | E-mail | 0 (plano gratuito) | preço público |
| CHIRPS, ERA5-Land | Back | Fontes de chuva | 0 | confirmado |
| INAMET, GGPEN | Back | Estações e vegetação | 0 no hackathon | por acordo |
| Claude (Anthropic) | Equipa | Assistência no desenho, código e documentação | 20/mês | confirmado |
| **Total mensal** | | | **32 USD/mês** (12 de infra-estrutura + 20 de ferramenta) | |

SMS, USSD, pagamentos e emissão são **simulados**: não custam nada hoje.

Limitações destas escolhas gratuitas: o Vercel Hobby é só para uso não comercial; a app instalada com a conta Apple gratuita deixa de abrir ao fim de 7 dias e não pode ir para a App Store; os mosaicos do OpenStreetMap não podem ser usados em volume.

## 2. Piloto com agricultores reais (uma campanha)

Custos a somar aos de cima para pôr a app nas lojas e a web em uso real.

| Item | Parte | Custo | Estado |
|---|---|---|---|
| Apple Developer Program | Front | 99/ano | preço público |
| Google Play Console | Front | 25, uma vez | preço público |
| Vercel Pro (uso comercial) | Front | 20/mês por membro da equipa | preço público |
| Expo EAS Starter (builds na nuvem para iOS e Android) | Front | 19/mês + uso; ou 0 compilando localmente | preço público |
| Mosaicos de mapa com contrato (ou servidor próprio) | Front | a orçamentar | a confirmar |
| Domínio próprio (ou subdomínio da NOSSA) | Front e back | custo anual do registo, ou 0 | a confirmar |
| Base de dados com réplica e cópias fora do servidor | Back | 1 a 3 vezes o VPS actual | estimativa do backend (doc 13) |
| SMS de avisos | Back | preço por SMS × apólices × mensagens | a confirmar com a operadora |
| USSD `*123#` | Back | contrato com a operadora (código curto e sessões) | a confirmar |
| Pagamentos por carteira móvel | Back | comissão por transacção do fornecedor | a confirmar |
| Acordo de dados com o INAMET | Back | por acordo | a confirmar |

**Fixo conhecido para o piloto, só do front:** cerca de 124 USD no arranque (Apple e Google) e cerca de 20 a 40 USD/mês (Vercel Pro e, se usado, EAS Starter). Os maiores custos variáveis (SMS, USSD, pagamentos) dependem de contratos que ainda não existem.

## 3. Custo por agricultor

Não estimámos: depende do preço por SMS e por sessão USSD em Angola e da comissão dos pagamentos, que só a operadora e o fornecedor de pagamentos podem dar. A fórmula para o fazer:

```
custo por apólice e campanha = (SMS por apólice × preço do SMS)
                              + (sessões USSD × preço da sessão)
                              + (comissão do pagamento do prémio + comissão da indemnização, se houver)
                              + (custo fixo mensal × meses da campanha ÷ apólices)
```

O prémio já inclui uma parcela de custos (Anexo A.3, «Ver cálculo» no C3), onde estes valores entram quando forem conhecidos.

## 4. Fontes dos preços

- Vercel: https://vercel.com/pricing
- Apple Developer Program: https://developer.apple.com/programs/whats-included/
- Google Play Console: https://support.google.com/googleplay/android-developer/answer/6112435
- Expo EAS: https://expo.dev/pricing
- Política de uso dos mosaicos do OpenStreetMap: https://operations.osmfoundation.org/policies/tiles/
- Backend: doc 13 do backend
