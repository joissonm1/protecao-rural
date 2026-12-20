import { describe, expect, it } from "vitest";
import { activeProduct, toSubscription, type Ctx } from "./client";

/** Decisão 198: /products/active?farm_id= diz se cada produto se vende na estação da lavra (R18). */
describe("produtos vendáveis no gateway (decisão 198)", () => {
  const cfg = { windows: [{ id: "FEIJAO1_OUT_DEZ", direction: "SECA" }], inametParams: { crop: "Feijão" } };
  const ctx = (list: unknown[]) =>
    ({ token: "t", be: { get: async () => list }, catalog: async () => [], readNotices: new Set() }) as unknown as Ctx;

  it("passa sellable e a razão, e marca as épocas", async () => {
    const reason = "Ainda não há seguro de Feijão nesta zona: aqui a seca é frequente demais para um preço justo.";
    const p = await activeProduct(
      ctx([
        { productId: "b", name: "Feijão 2.ª época", configJson: cfg, sellable: true, notSellableReason: null },
        { productId: "a", name: "Feijão 1.ª época", configJson: cfg, sellable: false, notSellableReason: reason },
      ]),
      "farm-1",
      "a",
    );
    expect(p.sellable).toBe(false);
    expect(p.notSellableReason).toBe(reason);
    expect(p.alternatives?.map((x) => [x.id, x.sellable])).toEqual([
      ["b", true],
      ["a", false],
    ]);
  });

  it("sem o campo (API antiga ou catálogo), assume que se vende", async () => {
    const p = await activeProduct(ctx([{ productId: "a", name: "Milho", configJson: cfg }]), "farm-1");
    expect(p.sellable).toBe(true);
    expect(p.notSellableReason).toBeNull();
  });

  it("decisão 200: lê o período de adesão (RN-04) e marca as épocas fechadas", async () => {
    const sub = { open: false, opensAt: "2027-09-15T00:00:00.000Z", closesAt: "2027-10-31T23:59:59.999Z", message: "A adesão está fechada.", rule: "RN-04" };
    const p = await activeProduct(ctx([{ productId: "a", name: "Milho", configJson: cfg, sellable: true, subscription: sub }, { productId: "b", name: "Milho 2", configJson: cfg }]), "farm-1");
    expect(p.subscription).toEqual({ open: false, opensAt: sub.opensAt, closesAt: sub.closesAt, message: sub.message });
    expect(p.alternatives?.map((x) => x.subscriptionOpen)).toEqual([false, undefined]);
    expect(toSubscription(undefined)).toBeUndefined();
  });
});
