import { describe, expect, it } from "vitest";
import { formatPhone, isServiceCode, isValidPhone, nextText, onlyUssdKeys, parseUssd, secondsLeft } from "./ussd-model";

describe("ussd-model", () => {
  it("acumula o texto com * (convenção dos agregadores)", () => {
    expect(nextText("", "1")).toBe("1");
    expect(nextText("1", "2")).toBe("1*2");
  });

  it("tira o prefixo CON/END e respeita os 160 caracteres", () => {
    expect(parseUssd("CON Capital a segurar:\n1. 50 000 Kz")).toEqual({ more: true, body: "Capital a segurar:\n1. 50 000 Kz" });
    expect(parseUssd("END Obrigado.")).toEqual({ more: false, body: "Obrigado." });
    expect(parseUssd(`END ${"x".repeat(300)}`).body).toHaveLength(160);
    expect(parseUssd("sem prefixo").more).toBe(false);
  });

  it("conta 180 s a partir do início", () => {
    expect(secondsLeft(0, 0)).toBe(180);
    expect(secondsLeft(0, 179_400)).toBe(1);
    expect(secondsLeft(0, 200_000)).toBe(0);
  });

  it("valida código, teclas e telefone", () => {
    expect(isServiceCode(" *123# ")).toBe(true);
    expect(isServiceCode("*124#")).toBe(false);
    expect(onlyUssdKeys("1a*2#b")).toBe("1*2#");
    expect(isValidPhone("923456123")).toBe(true);
    expect(isValidPhone("92345612")).toBe(false);
    expect(formatPhone("923456123")).toBe("+244 923 456 123");
  });
});
