import { describe, expect, it } from "vitest";
import { payoutAt, previewPremium, previewTable } from "./preview";
import type { PayoutRow, PremiumBreakdown } from "@/types";

/** Decisão 201: a pré-visualização tem de dar o mesmo que a API. Valores reais da API local (Cela EEAC, milho). */
describe("pré-visualização da simulação (decisão 201)", () => {
  const b: PremiumBreakdown = {
    model: "ANEXO_A_4_CAMADAS",
    expectedLossPct: 2.94,
    sigmaPct: 8.05,
    lambda: 0.3,
    expensesPct: 25,
    pure: 2941,
    risk: 5357,
    commercial: 7143,
    taxes: 0,
    total: 7143,
    commercialRatePct: 7.14,
  };
  const base = { capital: 100000, total: 7143 };

  it("dá o prémio da API para outro capital (50 000 Kz → 3 571 Kz, agricultor 1 429)", () => {
    const p = previewPremium(b, 50000, 60, base);
    expect(p.total).toBe(3571);
    expect(p.sponsor).toBe(2142);
    expect(p.farmer).toBe(1429);
    expect(previewPremium(b, 100000, 60, base).farmer).toBe(2858);
  });

  const table: PayoutRow[] = [
    { rainMm: 552.75, label: "", payout: 0 },
    { rainMm: 552.75, label: "", payout: 25000 },
    { rainMm: 442.2, label: "", payout: 50000 },
    { rainMm: 331.65, label: "", payout: 100000 },
  ];

  it("escala a tabela e diz quanto recebe para a chuva escolhida", () => {
    expect(previewTable(table, 100000, 50000).map((r) => r.payout)).toEqual([0, 12500, 25000, 50000]);
    expect(payoutAt(table, 100000, 80000, 600, true).payout).toBe(0);
    expect(payoutAt(table, 100000, 80000, 500, true)).toEqual({ row: 1, pct: 25, payout: 20000 });
    expect(payoutAt(table, 100000, 80000, 400, true).payout).toBe(40000);
    expect(payoutAt(table, 100000, 80000, 100, true).payout).toBe(80000);
  });
});
