import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { claimDetails } from "@/mocks/data";
import { claimId } from "@/mocks/constants";
import { ClaimDetail } from "./claim-detail";

const claim = vi.hoisted(() => ({ current: undefined as unknown }));
vi.mock("@/lib/api", () => ({
  useClaim: () => ({ data: claim.current, isPending: false, isError: false, error: null, refetch: () => {} }),
  // O painel de segunda opinião (v0.3) também consulta a API: aqui, sem sinalização.
  useSecondOpinion: () => ({ data: [], isPending: false, isError: false }),
  useIndicators: () => ({ data: [], isPending: false, isError: false }),
}));

afterEach(cleanup);

const calc = () => screen.getByLabelText("Cálculo passo a passo");

describe("G5 · cálculo do sinistro", () => {
  it("curva em escalões sem calculationDetail: só o valor final e o aviso", () => {
    const c = claimDetails[claimId(156)];
    expect(c.curve).toBe("ESCALOES");
    expect(c.calculationDetail).toBeUndefined();
    claim.current = c;
    render(<ClaimDetail id={c.id} variant="page" />);

    const box = within(calc());
    expect(box.getByText("Cálculo detalhado disponível com a API.")).toBeTruthy();
    expect(box.getByText(/50\s000\sKz/)).toBeTruthy();
    // Nenhum passo recalculado no cliente: sem lista, sem fórmula, sem limiares.
    expect(box.queryByRole("list")).toBeNull();
    expect(box.queryByText(/Chuva de/)).toBeNull();
    expect(box.queryByText(/limiar/)).toBeNull();
    expect(box.queryByText(/RN-57/)).toBeNull();
  });

  it("curva linear: o passo a passo continua a aparecer", () => {
    const c = claimDetails[claimId(123)];
    claim.current = c;
    render(<ClaimDetail id={c.id} variant="page" />);
    expect(within(calc()).getAllByRole("listitem").length).toBeGreaterThanOrEqual(3);
    expect(within(calc()).queryByText("Cálculo detalhado disponível com a API.")).toBeNull();
  });
});
