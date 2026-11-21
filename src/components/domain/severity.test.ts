import { describe, expect, it } from "vitest";
import { severityOf, severityOfPct } from "./severity";

describe("severityOfPct", () => {
  it("separa os níveis nos cortes", () => {
    expect(severityOfPct(0)).toBe("SEM_EVENTO");
    expect(severityOfPct(0.2)).toBe("LEVE");
    expect(severityOfPct(0.25)).toBe("LEVE");
    expect(severityOfPct(1 / 3)).toBe("MODERADA");
    expect(severityOfPct(0.5)).toBe("MODERADA");
    expect(severityOfPct(2 / 3)).toBe("SEVERA");
    expect(severityOfPct(0.92)).toBe("SEVERA");
    expect(severityOfPct(1)).toBe("MAXIMA");
  });
});

describe("severityOf (produto A: T = 310, E = 185)", () => {
  it("acima de T não há pagamento", () => expect(severityOf(724, 310, 185)).toBe("SEM_EVENTO"));
  it("2012/13: 261,4 mm (38,9%) é moderada", () => expect(severityOf(261.4, 310, 185)).toBe("MODERADA"));
  it("2018/19: 195,3 mm é severa", () => expect(severityOf(195.3, 310, 185)).toBe("SEVERA"));
  it("em E ou abaixo é máxima", () => expect(severityOf(185, 310, 185)).toBe("MAXIMA"));
});
