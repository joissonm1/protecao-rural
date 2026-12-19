import { describe, expect, it } from "vitest";
import { certificateHtml, certificateTable } from "./certificate";
import type { ClientPolicy } from "@/types";

const base = {
  id: "NS-PAR-2026-000123", status: "ACTIVA", productVersion: "v2", crop: "Massango", direction: "SECA", capital: 100000,
  premium: { total: 12900, farmer: 5160, farmerPaid: true, sponsor: 7740, sponsorPaid: false },
  farm: { id: "f1", lat: -16.78, lon: 14.98, areaHa: 1.5, municipio: "Ombadja", provincia: "Cunene", crop: "massango", pixel: "x", createdAt: "2026-10-15T09:00:00Z" },
  windowStart: "2026-12-01T00:00:00Z", windowEnd: "2027-03-31T00:00:00Z", triggerMm: 310, exitMm: 185,
  primarySource: "INAMET", confirmationSource: "ERA5-Land", issuedAt: "2026-10-15T10:31:00Z", acceptance: null, timeline: [],
} as unknown as ClientPolicy;

describe("certificado da apólice (decisão 166)", () => {
  it("tabela linear de seca: 0 no limite e o capital todo no fim", () => {
    const t = certificateTable(base);
    expect(t[0]).toEqual({ rain: "310 mm ou mais", level: "sem pagamento", pay: 0 });
    expect(t.at(-1)).toEqual({ rain: "185 mm ou menos", level: "máxima", pay: 100000 });
    // 279, 248 e 216 mm impressos: o valor é o dessa chuva (curva linear).
    expect(t.map((r) => r.pay)).toEqual([0, 24800, 49600, 75200, 100000]);
  });

  it("tabela por escalões de excesso: cada linha no seu escalão", () => {
    const t = certificateTable({ ...base, direction: "EXCESSO", triggerMm: 750, exitMm: 900, curve: "ESCALOES", curveSteps: 4 });
    expect(t.map((r) => r.pay)).toEqual([0, 25000, 50000, 75000, 100000]);
    expect(t[0].rain).toBe("750 mm ou menos");
    expect(t.at(-1)!.rain).toBe("900 mm ou mais");
  });

  it("HTML com o número, datas em hora de Angola e sem palavras proibidas ao cliente", () => {
    const html = certificateHtml({ policy: base, holder: { name: "Ana" }, verifyUrl: "https://x/verificar", qr: [[true, false], [false, true]] });
    expect(html).toContain("NS-PAR-2026-000123");
    expect(html).toContain("15/10/2026 · 11:31");
    for (const w of ["limiar", "indicador", "sinistro", "evento"]) expect(html.toLowerCase()).not.toContain(w);
  });

  it("escapa o texto vindo da API", () => {
    const html = certificateHtml({ policy: base, holder: { name: "<script>x</script>" }, verifyUrl: "https://x" });
    expect(html).not.toContain("<script>x");
  });
});
