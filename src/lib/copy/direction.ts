/**
 * Textos que dependem da direcção do risco (SPEC §3.3, regra 2 do CLAUDE.md, D-005/D-027).
 * Nenhum ecrã escreve «menos de», «abaixo do limite» ou «contra a seca» directamente: usa estas funções.
 * TS puro, sem imports de runtime: usado pela web, pela app Expo (`@shared/lib/copy/direction`), pelo USSD e pelos SMS do mock.
 * Sem «limiar», «indicador», «sinistro» nem «evento» (RN-89).
 *
 * AMBOS (seca e excesso na mesma apólice): os ecrãs do cliente ainda só recebem um T; enquanto a API não devolver
 * o T do excesso, os textos de AMBOS falam do lado da seca e dizem que há também protecção contra o excesso.
 */

export type RiskDirection = "SECA" | "EXCESSO" | "AMBOS";

type N = number | string;

/** «o seu milho», «a sua mandioca», «os seus citrinos»: o artigo segue a cultura. */
export function yourCrop(crop: string): string {
  const c = crop.trim().toLowerCase();
  if (/s$/.test(c)) return `os seus ${c}`;
  if (/a$/.test(c) || /^batata/.test(c)) return `a sua ${c}`;
  return `o seu ${c}`;
}

/** 552.8 → «552,8»; 310 → «310». Strings passam tal como vêm (já formatadas). */
const mm = (v: N) => (typeof v === "number" ? String(Math.round(v * 10) / 10).replace(".", ",") : v);

const isExcess = (d: RiskDirection) => d === "EXCESSO";

/** «seca» · «excesso de chuva» · «seca e excesso de chuva» */
export function riskName(d: RiskDirection): string {
  return d === "EXCESSO" ? "excesso de chuva" : d === "AMBOS" ? "seca e excesso de chuva" : "seca";
}

/** «a falta de chuva» · «o excesso de chuva» · «a falta e o excesso de chuva» (depois de «contra»). */
export function riskAgainst(d: RiskDirection): string {
  return d === "EXCESSO" ? "o excesso de chuva" : d === "AMBOS" ? "a falta e o excesso de chuva" : "a falta de chuva";
}

/** Título curto do produto: «Seguro de seca · massango». */
export function productHeading(d: RiskDirection, crop: string): string {
  return `Seguro de ${riskName(d)} · ${crop.toLowerCase()}`;
}

/** «Proteja o seu massango contra a seca». */
export function protectHeadline(d: RiskDirection, crop: string): string {
  const what = d === "EXCESSO" ? "o excesso de chuva" : d === "AMBOS" ? "a seca e o excesso de chuva" : "a seca";
  return `Proteja ${yourCrop(crop)} contra ${what}`;
}

/** «MASSANGO» ou «massango» → «Massango», para mostrar a cultura da lavra. */
export function cropName(crop: string): string {
  const c = crop.trim().toLowerCase();
  return c ? c[0].toUpperCase() + c.slice(1) : c;
}

/** «A sua lavra de massango está protegida» (serve a qualquer cultura do produto, decisão 159). */
export function cropProtected(crop: string): string {
  return `A sua lavra de ${crop.toLowerCase()} está protegida`;
}

/** «chover menos de 310 mm» · «chover mais de 600 mm» */
export function payWhen(d: RiskDirection, triggerMm: N): string {
  return `chover ${isExcess(d) ? "mais" : "menos"} de ${mm(triggerMm)} mm`;
}

/** `trigger.short`: «Recebe se chover menos de {T} mm». */
export function triggerShort(d: RiskDirection, triggerMm: N): string {
  return `Recebe se ${payWhen(d, triggerMm)}`;
}

/** `trigger.max`: «185 mm ou menos: recebe tudo». */
export function triggerMax(d: RiskDirection, exitMm: N): string {
  return `${exitMm} mm ou ${isExcess(d) ? "mais" : "menos"}: recebe tudo`;
}

/** «abaixo» (seca) · «acima» (excesso): o lado em que se recebe. */
export function paySide(d: RiskDirection): "abaixo" | "acima" {
  return isExcess(d) ? "acima" : "abaixo";
}

/** O lado em que NÃO se recebe. */
export function noPaySide(d: RiskDirection): "abaixo" | "acima" {
  return isExcess(d) ? "abaixo" : "acima";
}

/** «Quanto menos chover, mais recebe.» */
export function moreLess(d: RiskDirection): string {
  return isExcess(d) ? "Quanto mais chover, mais recebe." : "Quanto menos chover, mais recebe.";
}

/** `noPay`: «Se chover 310 mm ou mais, não há pagamento.» */
export function noPay(d: RiskDirection, triggerMm: N): string {
  return `Se chover ${mm(triggerMm)} mm ou ${isExcess(d) ? "menos" : "mais"}, não há pagamento.`;
}

/** `explain`: frase simples do produto (C3, início). */
export function explain(d: RiskDirection, crop: string, from: string, to: string, triggerMm: N): string {
  return explainLimit(d, crop, from, to, `${mm(triggerMm)} mm`);
}

/** «chover menos de 75% da chuva normal da sua zona» (limites em % da normal, Anexo A.5). */
export function payWhenPct(d: RiskDirection, pct: N): string {
  return `chover ${isExcess(d) ? "mais" : "menos"} de ${pct}% da chuva normal da sua zona`;
}

/**
 * Como `explain`, com o limite já escrito com a unidade («552,8 mm») ou em % da normal, quando os mm ainda não
 * são conhecidos (antes de marcar a lavra). Use `payWhenPct` para o segundo caso.
 */
export function explainLimit(d: RiskDirection, crop: string, from: string, to: string, limit: string, pct?: N): string {
  const extra = d === "AMBOS" ? " Também protege contra o excesso de chuva." : "";
  const when = pct !== undefined ? payWhenPct(d, pct) : `chover ${isExcess(d) ? "mais" : "menos"} de ${limit}`;
  const what = crop.trim() ? yourCrop(crop) : "a sua lavra";
  return (
    `Este seguro protege ${what} contra ${riskAgainst(d === "AMBOS" ? "SECA" : d)}. ` +
    `Medimos a chuva na sua zona com a estação do INAMET e o satélite, e confirmamos com outra fonte. ` +
    `Se de ${from} a ${to} ${when}, recebe dinheiro. ${moreLess(d)}${extra}`
  );
}

/** «Pragas, doenças, roubo e gado não estão cobertos.» (+ cheias, nos seguros de seca). */
export function notCovered(d: RiskDirection): string {
  return d === "SECA" ? "Pragas, doenças, cheias, roubo e gado não estão cobertos." : "Pragas, doenças, roubo e gado não estão cobertos.";
}

/** `result.pay` sem o valor: «Choveu 195 mm, abaixo do limite» (+ « de 310 mm» se `triggerMm`). */
export function resultRain(d: RiskDirection, rainMm: N, triggerMm?: N): string {
  return `Choveu ${mm(rainMm)} mm, ${paySide(d)} do limite${triggerMm != null ? ` de ${mm(triggerMm)} mm` : ""}`;
}

/** `result.none`: «Choveu 724 mm, acima do limite. Não há pagamento.» */
export function resultNone(d: RiskDirection, rainMm: N, triggerMm?: N): string {
  return `Choveu ${mm(rainMm)} mm, ${noPaySide(d)} do limite${triggerMm != null ? ` de ${mm(triggerMm)} mm` : ""}. Não há pagamento.`;
}

/** Texto do simulador quando a chuva escolhida não dá pagamento. */
export function previewNoPay(d: RiskDirection): string {
  return `Choveu ${noPaySide(d)} do limite: não há pagamento.`;
}

/** Texto do simulador quando a chuva escolhida dá o capital todo. */
export function previewMax(d: RiskDirection): string {
  return isExcess(d) ? "Chuva muito acima do limite: recebe o capital todo." : "Chuva muito baixa: recebe o capital todo.";
}

/** `advance` (RN-95): adiantamento garantido a meio da época. */
export function advanceText(d: RiskDirection, rainMm: N, triggerMm: N): string {
  const certain = isExcess(d) ? `já passou os ${mm(triggerMm)} mm` : `mesmo que chova muito até ao fim, já não chega aos ${mm(triggerMm)} mm`;
  return `Até agora choveu ${mm(rainMm)} mm e ${certain}. Por isso pagamos já esta parte. Se houver mais a receber, chega no fim da época.`;
}

/** Reclamação: «Se perdeu a colheita por falta de chuva…». */
export function lossCause(d: RiskDirection): string {
  return d === "EXCESSO" ? "por excesso de chuva" : d === "AMBOS" ? "por falta ou excesso de chuva" : "por falta de chuva";
}

/* ---------- USSD e SMS (sem acentos, ≤ 160 caracteres) ---------- */

/** «Seguro de Seca» · «Seguro Chuva a Mais» · «Seguro Seca e Chuva» */
export function ussdTitle(d: RiskDirection): string {
  return d === "EXCESSO" ? "Seguro Chuva a Mais" : d === "AMBOS" ? "Seguro Seca e Chuva" : "Seguro de Seca";
}

/** «chover menos de 310 mm» (já sem acentos). */
export const ussdPayWhen = payWhen;

/** «acima do limite» sem acentos: igual (as palavras não têm acentos). */
export function ussdNoPaySide(d: RiskDirection): string {
  return `${noPaySide(d)} do limite`;
}
