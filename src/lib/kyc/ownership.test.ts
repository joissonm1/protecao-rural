import { describe, expect, it } from "vitest";
import { emptyOwnership, expectedKyc, ownershipBody, validateOwnership } from "./ownership";

/** Decisão 202: KYC simulado da propriedade da lavra. */
describe("propriedade da lavra (decisão 202)", () => {
  const ok = { ...emptyOwnership("Dona Esperança"), docNumber: "tc-2024-118", photoAttached: true, declaration: true };

  it("pede documento, fotografia e declaração", () => {
    expect(Object.keys(validateOwnership(emptyOwnership("Dona Esperança"))).sort()).toEqual(["declaration", "docNumber", "photo"]);
    expect(validateOwnership(ok)).toEqual({});
  });

  it("pede o BI do dono quando a terra não é de quem regista", () => {
    const rent = { ...ok, relation: "ARRENDATARIO" as const, holderName: "João Manuel" };
    expect(validateOwnership(rent).holderDocument).toBeDefined();
    expect(validateOwnership({ ...rent, holderDocument: "006123456la041" })).toEqual({});
  });

  it("verifica o dono com o documento no nome da conta; o resto fica em análise", () => {
    expect(expectedKyc({ ...ok, holderName: "dona esperanca" }, "Dona Esperança").status).toBe("VERIFICADA");
    expect(expectedKyc({ ...ok, holderName: "Outra Pessoa" }, "Dona Esperança").status).toBe("EM_ANALISE");
    expect(expectedKyc({ ...ok, relation: "AUTORIZADO" }, "Dona Esperança").status).toBe("EM_ANALISE");
  });

  it("envia o número em maiúsculas e o BI só quando a terra é de outro", () => {
    expect(ownershipBody(ok)).toMatchObject({ relation: "DONO", docNumber: "TC-2024-118" });
    expect(ownershipBody(ok)).not.toHaveProperty("holderDocument");
  });
});
