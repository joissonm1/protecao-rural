import { describe, expect, it } from "vitest";
import { parseDayMonthYear } from "./parse-date";

describe("parseDayMonthYear", () => {
  it("converte DD/MM/AAAA para ISO", () => {
    expect(parseDayMonthYear("01/10/2018")).toBe("2018-10-01");
    expect(parseDayMonthYear(" 1/4/2019 ")).toBe("2019-04-01");
  });
  it("recusa datas que não existem ou formatos errados", () => {
    expect(parseDayMonthYear("31/02/2019")).toBeNull();
    expect(parseDayMonthYear("2019-04-01")).toBeNull();
    expect(parseDayMonthYear("1/4")).toBeNull();
  });
});
