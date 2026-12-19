/**
 * Utilitários dos adaptadores: números do backend (o Prisma devolve Decimal como string), telefones,
 * identificadores legíveis e nomes das fontes. TS puro (web e app).
 */
import type { Municipio, ProductDirection } from "../../../types";

/** Decimal do backend ("310.0", "15362.1") ou número → número. `null`/vazio → null. */
export function num(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

/** Como `num`, mas 0 quando não há valor. */
export const num0 = (v: unknown): number => num(v) ?? 0;

/** Kwanzas inteiros, por defeito (RN-57): o backend já os entrega inteiros; isto só protege de strings. */
export const kz = (v: unknown): number => Math.floor(num0(v));

/** Milímetros com 1 casa. */
export const mm1 = (v: unknown): number => Math.round(num0(v) * 10) / 10;

/** "923456123" ou "+244923456123" → "+244923456123" (o backend guarda em E.164). */
export function toE164(phone: string): string {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("244") && d.length === 12) return `+${d}`;
  return `+244${d.slice(-9)}`;
}

/** "+244923456123" → "923456123" (o front trabalha com os 9 algarismos). */
export function toLocal(phone: string | null | undefined): string {
  return (phone ?? "").replace(/\D/g, "").slice(-9);
}

/** Documento sempre mascarado no front (mostra só os 5 últimos). */
export const maskDocument = (doc: string | null | undefined) => `•••••••••${(doc ?? "").slice(-5)}`;

/** Município do front a partir do texto do backend (Cunene: Ombadja e Cuanhama; Huíla: Matala e Quipungo). */
export const municipio = (m: string | null | undefined): Municipio => {
  const t = (m ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (t.includes("matala")) return "Matala";
  if (t.includes("quipungo")) return "Quipungo";
  if (t.includes("cuanhama") || t.includes("ondjiva") || t.includes("kwanyama")) return "Cuanhama";
  return "Ombadja";
};

export const direction = (d: unknown): ProductDirection => (d === "EXCESSO" || d === "AMBOS" ? d : "SECA");

/** Nome legível de uma fonte a partir do código do backend (rótulo, não regra de negócio). */
const SOURCE_NAMES: Record<string, string> = {
  INAMET_STATION: "Estações INAMET",
  FONTE_COMBINADA_NACIONAL: "Fonte combinada nacional (INAMET + CHIRPS v3)",
  CHIRPS_V3_FINAL: "CHIRPS v3",
  CHIRPS_V3_PRELIM: "CHIRPS v3 (preliminar)",
  ERA5_LAND: "ERA5-Land",
  GGPEN_TECH_AGRO: "GGPEN Tech-Agro",
  REPLAY_SOURCE: "Repetição histórica",
};
export const sourceName = (code: string | null | undefined) => (code ? SOURCE_NAMES[code] ?? code : "n/d");

/** Fonte que decide e fonte que confirma (docs do backend, D-021): o backend ainda não as expõe por produto. */
export const DECISION_SOURCE = "FONTE_COMBINADA_NACIONAL";
export const CONFIRMATION_SOURCE = "ERA5_LAND";

/**
 * Identificadores legíveis. As rotas do backend usam UUID; o front mostra números como "NS-PAR-2026-000001"
 * (apólices) e códigos curtos para sinistros, pagamentos e casos. O mapa guarda a ida e a volta.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: string) => UUID.test(s);

export class IdMap {
  private toUuid = new Map<string, string>();
  private toLabel = new Map<string, string>();

  /** Guarda e devolve o rótulo de um UUID. Sem rótulo dado, cria um a partir do prefixo e do UUID. */
  label(uuid: string, label?: string | null, prefix = ""): string {
    const l = label || this.toLabel.get(uuid) || `${prefix}${uuid.slice(0, 8).toUpperCase()}`;
    this.toUuid.set(l, uuid);
    this.toLabel.set(uuid, l);
    return l;
  }

  /** Rótulo (ou UUID) → UUID, se conhecido. */
  uuid(id: string): string | null {
    if (isUuid(id)) return id;
    return this.toUuid.get(id) ?? null;
  }
}

/** Datas da campanha a partir do calendário do produto ("12-01" → ISO), relativo a uma data de referência. */
export function campaignDates(
  ref: Date,
  md: { windowStart: string; windowEnd: string; subscriptionOpen: string; subscriptionClose: string },
) {
  // A campanha começa no ano da subscrição; depois do fim da janela (Abril) passa para a seguinte.
  const endMonth = Number(md.windowEnd.slice(0, 2));
  const y = ref.getUTCMonth() + 1 > endMonth ? ref.getUTCFullYear() : ref.getUTCFullYear() - 1;
  const startYear = Number(md.windowStart.slice(0, 2)) >= Number(md.subscriptionOpen.slice(0, 2)) ? y : y + 1;
  const endYear = Number(md.windowEnd.slice(0, 2)) < Number(md.windowStart.slice(0, 2)) ? startYear + 1 : startYear;
  const at = (year: number, m: string, end = false) => `${year}-${m}T${end ? "23:59:59.000" : "00:00:00.000"}Z`;
  return {
    windowStart: at(startYear, md.windowStart),
    windowEnd: at(endYear, md.windowEnd, true),
    subscriptionOpen: at(y, md.subscriptionOpen),
    subscriptionClose: at(y, md.subscriptionClose, true),
  };
}

/** Época "2026/27" → datas da janela. */
export function seasonDates(season: string, windowStart: string, windowEnd: string) {
  const y = Number(season.slice(0, 4));
  const endYear = Number(windowEnd.slice(0, 2)) < Number(windowStart.slice(0, 2)) ? y + 1 : y;
  return { windowStart: `${y}-${windowStart}T00:00:00.000Z`, windowEnd: `${endYear}-${windowEnd}T23:59:59.000Z` };
}

/** Lê o `exp` de um JWT (sem verificar: a verificação é do backend). */
export function jwtExpiry(token: string): string {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = typeof atob === "function" ? atob(part) : "";
    const exp = (JSON.parse(json) as { exp?: number }).exp;
    if (exp) return new Date(exp * 1000).toISOString();
  } catch {
    /* sem exp legível: usa o prazo de 1 dia do backend */
  }
  return new Date(Date.now() + 24 * 3600 * 1000).toISOString();
}
