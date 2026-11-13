import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { colors, fontSize, fonts, layout, radius, shadows, spacingBase } from "./tokens";

// Ambiente jsdom: import.meta.url não é file://, por isso o caminho parte da raiz do projecto.
const css = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");
const theme = css.match(/@theme\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
const vars = Object.fromEntries(
  [...theme.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
);
const camel = (s: string) => s.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
const group = (prefix: string) =>
  Object.fromEntries(
    Object.entries(vars)
      .filter(([k]) => k.startsWith(`${prefix}-`))
      .map(([k, v]) => [camel(k.slice(prefix.length + 1)), v]),
  );

describe("tokens.ts espelha o @theme de globals.css", () => {
  it("encontra o bloco @theme", () => {
    expect(Object.keys(vars).length).toBeGreaterThan(30);
  });

  it("tem exactamente as mesmas cores, com os mesmos valores", () => {
    const cssColors = group("color");
    expect(Object.keys(colors).sort()).toEqual(Object.keys(cssColors).sort());
    for (const [k, v] of Object.entries(cssColors)) expect(colors[k as keyof typeof colors], k).toBe(v.toLowerCase());
  });

  it("tamanhos de letra, raios, espaçamento, fontes, sombras e layout", () => {
    const px = (v: string) => Number(v.replace("px", ""));
    expect(Object.fromEntries(Object.entries(group("text")).map(([k, v]) => [k, px(v)]))).toEqual(fontSize);
    expect(Object.fromEntries(Object.entries(group("radius")).map(([k, v]) => [k, px(v)]))).toEqual(radius);
    expect(px(vars.spacing)).toBe(spacingBase);
    expect(group("font")).toEqual(fonts);
    expect(group("shadow")).toEqual(shadows);
    expect(px(vars["container-portal"])).toBe(layout.containerPortal);
  });
});
