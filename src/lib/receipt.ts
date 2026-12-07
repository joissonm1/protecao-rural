import type { VerificationReceipt } from "@/types";

/**
 * Recibo verificável (RN-96) no browser: descarregar, passar ao verificador e ler os campos para mostrar.
 * Nada aqui decide ou recalcula: a conta é sempre refeita pelo servidor (`POST /public/verify-receipt`).
 */

/** Armazenamento de sessão usado só para levar o recibo de G5/C7 até /verificar (listado em /cookies). */
export const RECEIPT_HANDOFF_KEY = "pr-verify-receipt";

const str = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : undefined);
const numOf = (v: unknown) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : undefined;
};
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** Texto do recibo, legível (2 espaços). O servidor ordena as chaves antes do hash, por isso a formatação não conta. */
export const receiptText = (r: VerificationReceipt) => JSON.stringify(r, null, 2);

/** Guarda o recibo na sessão do separador; a página /verificar lê-o e apaga-o. Nunca vai no endereço. */
export function handOffReceipt(r: VerificationReceipt) {
  sessionStorage.setItem(RECEIPT_HANDOFF_KEY, receiptText(r));
}

export function takeHandedOffReceipt(): string | null {
  try {
    const t = sessionStorage.getItem(RECEIPT_HANDOFF_KEY);
    sessionStorage.removeItem(RECEIPT_HANDOFF_KEY);
    return t;
  } catch {
    return null;
  }
}

/** Descarrega o recibo como ficheiro `.json` (ex.: recibo-NS-PAR-2026-000001-final.json). */
export function downloadReceipt(r: VerificationReceipt) {
  const v = readReceipt(r);
  const phase = v.phase === "ADVANCE" ? "adiantamento" : "final";
  const name = `recibo-${(v.policyNumber ?? "apolice").replace(/[^\w-]/g, "_")}-${phase}.json`;
  const url = URL.createObjectURL(new Blob([receiptText(r)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface ReceiptView {
  policyNumber?: string;
  productCode?: string;
  productVersion?: string;
  phase?: string;
  capitalKz?: number;
  periodLabel?: string;
  startMonthDay?: string;
  endMonthDay?: string;
  direction?: string;
  triggerMm?: number;
  exitMm?: number;
  rainMm?: number;
  validDays?: number;
  totalDays?: number;
  sourceCode?: string;
  datasetVersion?: string;
  rawFileSha256?: string;
  rules: string[];
  indemnityPct?: number;
  indemnityKz?: number;
  alreadyPaidKz?: number;
  netPayableKz?: number;
  receiptHash?: string;
  receiptVersion?: string;
}

/** Lê os campos do recibo para os mostrar. Campos em falta ficam `undefined` (o ecrã omite-os). */
export function readReceipt(r: VerificationReceipt): ReceiptView {
  const w = obj(r.windowConfig);
  const o = obj(r.observationsSummary);
  return {
    policyNumber: str(r.policyNumber),
    productCode: str(r.productCode),
    productVersion: str(r.productVersion),
    phase: str(r.settlementPhase),
    capitalKz: numOf(r.capitalKz),
    periodLabel: str(w.label),
    startMonthDay: str(w.startMonthDay),
    endMonthDay: str(w.endMonthDay),
    direction: str(w.direction),
    triggerMm: numOf(w.triggerT),
    exitMm: numOf(w.exitE),
    rainMm: numOf(o.observedRainfallMm),
    validDays: numOf(o.validDays),
    totalDays: numOf(o.totalDays),
    sourceCode: str(o.sourceCode),
    datasetVersion: str(o.datasetVersion),
    rawFileSha256: str(o.rawFileSha256),
    rules: Array.isArray(r.ruleCodesApplied) ? r.ruleCodesApplied.map(String) : [],
    indemnityPct: numOf(r.indemnityPct),
    indemnityKz: numOf(r.indemnityKz),
    alreadyPaidKz: numOf(r.alreadyPaidKz),
    netPayableKz: numOf(r.netPayableKz),
    receiptHash: str(r.receiptHash),
    receiptVersion: str(r.receiptVersion),
  };
}

/**
 * Lê o texto colado ou carregado. Devolve o recibo ou uma mensagem simples.
 * Só confirma que é um objecto JSON; os campos obrigatórios são validados pelo servidor (RN-96).
 */
export function parseReceipt(text: string): { receipt: VerificationReceipt } | { error: string } {
  const t = text.trim();
  if (!t) return { error: "Escolha o ficheiro do recibo ou cole o seu conteúdo." };
  try {
    const v: unknown = JSON.parse(t);
    if (!v || typeof v !== "object" || Array.isArray(v)) return { error: "Isto não parece um recibo. Confirme que copiou o ficheiro todo." };
    return { receipt: v as VerificationReceipt };
  } catch {
    return { error: "Não foi possível ler o recibo. Confirme que copiou o ficheiro todo, do primeiro { ao último }." };
  }
}
