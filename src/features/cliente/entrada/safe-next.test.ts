import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext (open redirect em /cliente/codigo)", () => {
  it("aceita caminhos do próprio site, com query", () => {
    expect(safeNext("/apolices/NS-PAR-2018-000123")).toBe("/apolices/NS-PAR-2018-000123");
    expect(safeNext("/simular?capital=50000")).toBe("/simular?capital=50000");
    expect(safeNext("/cliente")).toBe("/cliente");
  });

  it("recusa outros sites e esquemas", () => {
    for (const bad of [
      "//evil.com",
      "///evil.com",
      "/\\evil.com",
      "/\\/evil.com",
      "\\\\evil.com",
      "https://evil.com",
      "http:/evil.com",
      "javascript:alert(1)",
      "JaVaScRiPt:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "/\t/evil.com",
      "/\n/evil.com",
      "/ /evil.com",
      "evil.com",
      "",
      null,
      undefined,
    ])
      expect([bad, safeNext(bad)]).toEqual([bad, null]);
  });

  it("recusa a própria entrada (evita ciclo)", () => {
    expect(safeNext("/cliente/entrar")).toBeNull();
    expect(safeNext("/cliente/codigo?pedido=x")).toBeNull();
    expect(safeNext("/cliente/../cliente/entrar")).toBeNull();
  });
});
