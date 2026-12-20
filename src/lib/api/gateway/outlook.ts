/**
 * Previsão: chuva esperada até ao fim da época (RN-85, decisão 175). Três rotas do backend, só informativas:
 * nunca decidem pagamentos. Kz e mm chegam como texto sem separadores; aqui passam a números, e a frase simples
 * da API ganha os formatos da UI (milhares com espaço fino, vírgula decimal, datas dd/mm/aaaa).
 */
import { formatInt } from "../../format";
import { REFERENCE_POINTS, referencePointName } from "../../geo/coverage";
import type {
  OutlookSource,
  OutlookStatus,
  PortfolioOutlook,
  RainOutlook,
  SourcesOutlook,
} from "../../../types";
import { policyUuid, type Ctx } from "./client";
import { campaign, policyId, type PortalCtx } from "./portal";
import type { Raw } from "./product";
import { kz, mm1, num0 } from "./util";

const iso = (d: string) =>
  d.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$3/$2/$1");

/** «Deve receber cerca de 25000 Kz a 2027-04-01 com 72.5%» → «25 000 Kz», «01/04/2027», «72,5%». */
export function tidySummary(text: string): string {
  return iso(text ?? "")
    .replace(/\b(\d{4,})(?=\s*Kz\b)/g, (n) => formatInt(Number(n)))
    .replace(/(\d)\.(\d)/g, "$1,$2");
}

const clock = (r: Raw) =>
  (r.clockLabel === "SIMULADO" ? "SIMULADO" : "REAL") as "REAL" | "SIMULADO";
const squash = (t: string) => t.normalize("NFD").replace(/[^a-z]/gi, "").toUpperCase();
/** «CELA_EEAC» → «Cela EEAC»; «Mussunde (Virtual Station)» → «Mussende» (nomes das estações de referência). */
const station = (s?: string | null, pixelId?: string | null) => {
  const byPixel = referencePointName(pixelId);
  if (byPixel || !s) return byPixel;
  if (/mussunde|mussende/i.test(s)) return "Mussende";
  const key = squash(s.replace(/\(virtual station\)/i, ""));
  return REFERENCE_POINTS.find((p) => squash(p.name) === key)?.name ?? s.replace(/_/g, " ");
};

function toSource(
  s: Raw | undefined,
  fileSha?: string,
  generatedAt?: string,
): OutlookSource {
  return {
    model: [s?.name, s?.model].filter(Boolean).join(" · ") || "n/d",
    author: s?.author ?? undefined,
    station: s?.apiStation ? station(s.apiStation) : undefined,
    limitation: s?.limitation ?? undefined,
    fileSha256: s?.fileSha256 ?? fileSha,
    generatedAt: s?.generatedAtUtc ?? generatedAt,
  };
}

function toRainOutlook(r: Raw): RainOutlook {
  const w: Raw = r.calculation?.windows?.[0] ?? {};
  return {
    clock: clock(r),
    asOfDate: r.asOfDate,
    summary: tidySummary(r.summary),
    disclaimer: r.disclaimer ?? "",
    status: (w.status ?? "EM_CURSO") as OutlookStatus,
    observedMm: mm1(w.observedMm),
    expectedRemainingMm: mm1(w.expectedRemainingMm),
    projectedMm: mm1(w.projectedMm),
    normalMm: mm1(w.normalMm),
    triggerMm: mm1(w.triggerMm),
    projectedIndexPct: Math.round(num0(w.projectedIndexPct) * 10) / 10,
    projectedPayoutPct: num0(w.projectedPayoutPct),
    projectedSeverity: w.projectedSeverity ?? undefined,
    projectedKz: kz(r.calculation?.projectedTotalKz ?? w.projectedKz),
    rainStillNeededMm:
      w.rainStillNeededMm != null ? mm1(w.rainStillNeededMm) : undefined,
    windowFrom: w.windowFromDate,
    windowTo: w.windowToDate,
    months: ((w.months as Raw[]) ?? []).map((m) => ({
      month: m.month,
      expectedMm: mm1(m.expectedMm),
      daysRemaining: num0(m.daysRemaining),
    })),
    formula: r.calculation?.formula ?? undefined,
    source: toSource(r.calculation?.source),
  };
}

/** Cliente (só a sua apólice). */
export async function clientOutlook(
  ctx: Ctx,
  id: string,
): Promise<RainOutlook> {
  const uuid = await policyUuid(ctx, id);
  return toRainOutlook(
    await ctx.be.get<Raw>(`/policies/${uuid}/rain-outlook`, ctx.token),
  );
}

/** Gestor e Operador (qualquer apólice). */
export async function portalOutlook(
  ctx: PortalCtx,
  id: string,
): Promise<RainOutlook> {
  const uuid = await policyId(ctx, id);
  return toRainOutlook(
    await ctx.be.get<Raw>(`/policies/${uuid}/rain-outlook`, ctx.token),
  );
}

export async function portfolioOutlook(
  ctx: PortalCtx,
): Promise<PortfolioOutlook> {
  const mode = (await campaign(ctx)).mode;
  const r = await ctx.be.get<Raw>(
    `/admin/portfolio/rain-outlook?campaignMode=${mode}`,
    ctx.token,
  );
  const t: Raw = r.totals ?? {};
  return {
    clock: clock(r),
    asOfDate: r.asOfDate,
    summary: tidySummary(r.summary),
    disclaimer: r.disclaimer ?? "",
    totals: {
      activePolicies: num0(t.activePolicies),
      projectedPolicies: num0(t.projectedPolicies ?? t.activePolicies),
      capitalKz: kz(t.capitalKz),
      reserveKz: kz(t.estimatedReserveKz),
      reservePctOfCapital: num0(t.estimatedReservePctOfCapital),
    },
    byTier: ((r.byTier as Raw[]) ?? [])
      .map((b) => ({
        payoutPct: num0(String(b.payoutPct).replace("%", "")),
        policies: num0(b.policies),
        projectedKz: kz(b.projectedKz),
      }))
      .sort((a, b) => a.payoutPct - b.payoutPct),
    byStation: ((r.byStation as Raw[]) ?? []).map((b) => ({
      station: station(b.apiStation) ?? "n/d",
      policies: num0(b.policies),
      capitalKz: kz(b.capitalKz),
      projectedKz: kz(b.projectedKz),
    })),
    alerts: ((r.alerts as Raw[]) ?? [])
      .map((a) => ({
        policyId: ctx.ids.label(a.policyId ?? a.policyNumber, a.policyNumber),
        productCode: a.productCode ?? "",
        station: referencePointName(a.pixelId),
        capitalKz: kz(a.capitalKz),
        projectedIndexPct: Math.round(num0(a.projectedIndexPct) * 10) / 10,
        projectedPayoutPct: num0(a.projectedPayoutPct),
        projectedKz: kz(a.projectedKz),
        status: (a.status ?? "EM_CURSO") as OutlookStatus,
      }))
      .sort((a, b) => b.projectedKz - a.projectedKz),
    skipped: ((r.skipped as Raw[]) ?? []).length,
    source: toSource(
      { model: r.calculation?.model, limitation: r.calculation?.limitation },
      r.calculation?.fileSha256,
      r.calculation?.generatedAtUtc,
    ),
  };
}

export async function sourcesOutlook(ctx: PortalCtx): Promise<SourcesOutlook> {
  const r = await ctx.be.get<Raw>("/admin/sources/rain-outlook", ctx.token);
  return {
    source: {
      ...toSource(r.source, r.sha256, r.generatedAtUtc),
      comparedWith: r.comparedWith?.file ?? undefined,
    },
    stations: ((r.stations as Raw[]) ?? []).map((s) => ({
      pixelId: s.pixelId,
      station: station(s.apiStation, s.pixelId) ?? s.pixelId,
      agreement: Object.values(
        (s.agreementWithInametNormal as Record<string, Raw>) ?? {},
      ).map((a) => ({
        productCode: a.productCode ?? "",
        pct: Math.round(num0(a.modelPctOfNormal) * 10) / 10,
      })),
      monthlyExpectedMm: Object.fromEntries(
        Object.entries(
          (s.monthlyExpectedMm as Record<string, string>) ?? {},
        ).map(([k, v]) => [k, mm1(v)]),
      ),
    })),
    excluded: ((r.excludedStations as Raw[]) ?? []).map((e) => ({
      station: String(e.apiStation ?? "").replace(
        /\s*\(Virtual Station\)/i,
        " (estação virtual)",
      ),
      peakMonth: e.peakMonth != null ? String(e.peakMonth) : undefined,
      reason: e.reason ?? "",
    })),
  };
}
