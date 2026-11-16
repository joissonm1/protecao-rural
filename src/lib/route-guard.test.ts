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

  it("o Cliente não entra em /gestor nem /operador: vai para a sua área (decisão 51)", () => {
    expect(guardRoute("/gestor", "C")).toBe("/cliente");
    expect(guardRoute("/operador", "C")).toBe("/cliente");
  });

  it("um perfil desconhecido não entra em nenhuma área e não fica em ciclo", () => {
    expect(guardRoute("/gestor", "X")).toBe("/entrar?next=%2Fgestor");
    expect(guardRoute("/operador", "")).toBe("/entrar?next=%2Foperador");
    expect(guardRoute("/apolices", "X")).toBe("/cliente/entrar?next=%2Fapolices");
    // O destino de uma redirecção nunca volta a redireccionar para outro sítio com o mesmo cookie.
    for (const role of ["G", "O", "C", "X", undefined])
      for (const path of ["/gestor", "/operador", "/cliente", "/apolices/1"]) {
        const to = guardRoute(path, role);
        if (to) expect(guardRoute(to.split("?")[0], role)).toBeNull();
      }
  });

  it("não protege as outras rotas e redirecciona /gestor/entrar", () => {
    expect(guardRoute("/entrar", undefined)).toBeNull();
    expect(guardRoute("/gestor/entrar", undefined)).toBe("/entrar");
  });

  it("rotas do cliente: sem sessão → /cliente/entrar com o destino (e a query)", () => {
    expect(guardRoute("/apolices/NS-PAR-2018-000123", undefined)).toBe("/cliente/entrar?next=%2Fapolices%2FNS-PAR-2018-000123");
    expect(guardRoute("/simular", undefined, "?capital=50000")).toBe("/cliente/entrar?next=%2Fsimular%3Fcapital%3D50000");
    expect(guardRoute("/cliente", undefined)).toBe("/cliente/entrar?next=%2Fcliente");
  });

  it("rotas do cliente: só o perfil C; G e O vão para a sua área (decisão 51)", () => {
    for (const p of ["/cliente", "/lavra", "/simular", "/adesao/SM-2018-000001", "/apolices", "/chuva/x", "/notificacoes", "/reclamacao"]) {
      expect(guardRoute(p, "C")).toBeNull();
      expect(guardRoute(p, "G")).toBe("/gestor");
      expect(guardRoute(p, "O")).toBe("/operador");
    }
  });

  it("públicas: entrada do cliente, /ussd, /entrar e prefixos parecidos", () => {
    for (const role of [undefined, "C", "G", "O"]) {
      expect(guardRoute("/cliente/entrar", role)).toBeNull();
      expect(guardRoute("/cliente/codigo", role)).toBeNull();
      expect(guardRoute("/ussd", role)).toBeNull();
      expect(guardRoute("/", role)).toBeNull();
    }
    expect(guardRoute("/clientes", undefined)).toBeNull();
    expect(guardRoute("/simulador", undefined)).toBeNull();
  });
});
