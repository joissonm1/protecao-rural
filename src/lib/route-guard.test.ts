import { describe, expect, it } from "vitest";
import { guardRoute } from "./route-guard";

describe("guardRoute (middleware)", () => {
  it("sem sessão manda para /entrar com o destino", () => {
    expect(guardRoute("/operador/casos/SN-2019-000187", undefined)).toBe("/entrar?next=%2Foperador%2Fcasos%2FSN-2019-000187");
    expect(guardRoute("/gestor/pagamentos", undefined)).toBe("/entrar?next=%2Fgestor%2Fpagamentos");
  });

  it("o Operador abre /operador/* e nunca /gestor/*", () => {
    expect(guardRoute("/operador", "O")).toBeNull();
    expect(guardRoute("/operador/casos/SN-2019-000187", "O")).toBeNull();
    expect(guardRoute("/gestor", "O")).toBe("/operador");
    expect(guardRoute("/gestor/auditoria", "O")).toBe("/operador");
  });

  it("o Gestor abre /gestor/* e /operador/* (leitura, decisão 14)", () => {
    expect(guardRoute("/gestor/demo", "G")).toBeNull();
    expect(guardRoute("/operador", "G")).toBeNull();
    expect(guardRoute("/operador/casos/SN-2019-000187", "G")).toBeNull();
  });

  it("um perfil desconhecido (ex.: Cliente) não entra em nenhuma área e não fica em ciclo", () => {
    expect(guardRoute("/gestor", "C")).toBe("/entrar");
    expect(guardRoute("/operador", "C")).toBe("/entrar");
    expect(guardRoute("/gestor", "X")).toBe("/entrar");
  });

  it("não protege as outras rotas e redirecciona /gestor/entrar", () => {
    expect(guardRoute("/entrar", undefined)).toBeNull();
    expect(guardRoute("/gestor/entrar", undefined)).toBe("/entrar");
  });
});
