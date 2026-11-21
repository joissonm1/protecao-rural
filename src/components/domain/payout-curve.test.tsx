import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PayoutCurve } from "./payout-curve";
import { curvePoints, payoutFormula, payoutKz, payoutPct } from "./payout";

afterEach(cleanup);

describe("excesso de chuva (E > T, SPEC §3.2)", () => {
  // Produto B do seed do backend: T 600, E 800.
  it("paga 0% até T e 100% a partir de E", () => {
    expect(payoutPct(600, 600, 800)).toBe(0);
    expect(payoutPct(500, 600, 800)).toBe(0);
    expect(payoutPct(800, 600, 800)).toBe(1);
    expect(payoutPct(900, 600, 800)).toBe(1);
  });
  it("linear: (R − T) / (E − T), ao kwanza por defeito", () => {
    expect(payoutKz(100_000, 700, 600, 800)).toBe(50_000);
    expect(payoutKz(100_000, 650.1, 600, 800)).toBe(25_050);
  });
  it("curva espelhada e fórmula com (chuva − T)", () => {
    expect(curvePoints(600, 800, "LINEAR", 1000)).toEqual([
      { mm: 0, pct: 0 },
      { mm: 600, pct: 0 },
      { mm: 800, pct: 1 },
      { mm: 1000, pct: 1 },
    ]);
    expect(payoutFormula(600, 800)).toContain("(chuva − 600) / 200");
  });
});

describe("cálculo da indemnização a partir de T e E", () => {
  it("paga 0% em T ou acima e 100% em E ou abaixo", () => {
    expect(payoutPct(310, 310, 185)).toBe(0);
    expect(payoutPct(400, 310, 185)).toBe(0);
    expect(payoutPct(185, 310, 185)).toBe(1);
    expect(payoutPct(0, 310, 185)).toBe(1);
  });

  it("linear: 195,3 mm com T=310 e E=185 paga 91 760 Kz sobre 100 000 Kz (G5)", () => {
    expect(payoutKz(100_000, 195.3, 310, 185)).toBe(91_760);
    expect(payoutPct(195.3, 310, 185)).toBeCloseTo(0.9176, 6);
  });

  it("arredonda ao kwanza por defeito", () => {
    // (310 − 300,1) / 125 × 50 000 = 3 960 Kz exactos; 300,2 → 3 920 Kz
    expect(payoutKz(50_000, 300.1, 310, 185)).toBe(3_960);
    expect(payoutKz(33_333, 250, 310, 185)).toBe(Math.floor((33_333 * 60) / 125));
  });

  it("muda com T e E: não usa 310 e 125 fixos", () => {
    expect(payoutKz(100_000, 250, 300, 200)).toBe(50_000);
    expect(payoutPct(250, 300, 200)).toBe(0.5);
    expect(payoutKz(100_000, 250, 320, 220)).toBe(70_000);
  });

  it("escalões: 25% por cada quarto entre E e T", () => {
    expect(payoutPct(309, 300, 200, "ESCALOES")).toBe(0); // acima de T
    expect(payoutPct(299, 300, 200, "ESCALOES")).toBe(0.25);
    expect(payoutPct(250, 300, 200, "ESCALOES")).toBe(0.5);
    expect(payoutPct(200, 300, 200, "ESCALOES")).toBe(1);
    expect(payoutKz(100_000, 270, 300, 200, "ESCALOES")).toBe(50_000);
  });

  it("escalões: o número vem do produto", () => {
    expect(payoutPct(299, 300, 200, "ESCALOES", 5)).toBe(0.2);
    expect(payoutPct(250, 300, 200, "ESCALOES", 5)).toBe(0.6);
    expect(payoutKz(100_000, 250, 300, 200, "ESCALOES", 2)).toBe(50_000);
    expect(payoutFormula(300, 200, "ESCALOES", 5)).toContain("5 escalões de 20%");
    // 5 escalões: 2 degraus interiores a mais que 3 escalões
    expect(curvePoints(300, 200, "ESCALOES", 400, 5).length).toBeGreaterThan(curvePoints(300, 200, "ESCALOES", 400, 3).length);
  });

  it("devolve 0 se E não for menor que T", () => {
    expect(payoutKz(100_000, 100, 200, 200)).toBe(0);
    expect(payoutPct(100, 200, 250)).toBe(0);
  });

  it("a fórmula escreve T e T − E dos parâmetros", () => {
    expect(payoutFormula(310, 185)).toBe(
      "Indemnização = Capital × (310 − chuva) / 125 · limitada a 0–100% · arredondada ao kwanza por defeito",
    );
    expect(payoutFormula(300, 200)).toContain("(300 − chuva) / 100");
    expect(payoutFormula(300, 200)).not.toContain("310");
  });

  it("linear: 4 vértices (100% até E, 0% a partir de T)", () => {
    expect(curvePoints(310, 185, "LINEAR", 400)).toEqual([
      { mm: 0, pct: 1 },
      { mm: 185, pct: 1 },
      { mm: 310, pct: 0 },
      { mm: 400, pct: 0 },
    ]);
  });
});

describe("PayoutCurve", () => {
  it("descreve a curva com T e E recebidos e mostra-os no eixo", () => {
    render(<PayoutCurve triggerMm={310} exitMm={185} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe("Curva: 0% acima de 310 mm, sobe linearmente até 100% em 185 mm");
    expect(screen.getByText("185 mm")).toBeTruthy();
    expect(screen.getByText("310 mm")).toBeTruthy();
  });

  it("recalcula o desenho quando T e E mudam", () => {
    const { container, rerender } = render(<PayoutCurve triggerMm={310} exitMm={185} />);
    const before = container.querySelector("polyline")!.getAttribute("points");
    rerender(<PayoutCurve triggerMm={280} exitMm={150} />);
    expect(container.querySelector("polyline")!.getAttribute("points")).not.toBe(before);
    expect(screen.getByRole("img").getAttribute("aria-label")).toContain("280 mm");
    expect(screen.getByRole("img").getAttribute("aria-label")).toContain("150 mm");
    expect(screen.queryByText("310 mm")).toBeNull();
  });

  it("escalões desenham mais vértices que a curva linear", () => {
    const { container, rerender } = render(<PayoutCurve triggerMm={310} exitMm={185} />);
    const linear = container.querySelector("polyline")!.getAttribute("points")!.split(" ").length;
    rerender(<PayoutCurve triggerMm={310} exitMm={185} curve="ESCALOES" />);
    expect(container.querySelector("polyline")!.getAttribute("points")!.split(" ").length).toBeGreaterThan(linear);
  });

  it("a curva em escalões fica marcada como ilustrativa; a linear não", () => {
    const { rerender } = render(<PayoutCurve triggerMm={310} exitMm={185} />);
    expect(screen.queryByText("Ilustrativa")).toBeNull();
    rerender(<PayoutCurve triggerMm={310} exitMm={185} curve="ESCALOES" steps={6} />);
    expect(screen.getByText("Ilustrativa")).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toContain("6 escalões");
  });
});
