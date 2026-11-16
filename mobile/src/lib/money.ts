import type { Kz, Mm } from "@shared/types";
import { formatKz } from "@shared/lib/format";

/**
 * 5160 → "5 160 Kz" (espaço inquebrável nos milhares). Kz inteiros (RN-57).
 * Usa o formatador partilhado com a web (src/lib/format.ts), sem Intl no agrupamento.
 */
export const formatKzApp = (v: Kz) => formatKz(v);

/** Só o número, sem "Kz" (valores grandes com a unidade à parte). */
export const formatKzNumber = (v: Kz) => formatKz(v).replace(/\s?Kz$/, "");

/** 142.4 → "142 mm" (no ecrã do agricultor a chuva aparece em mm inteiros, como nos avisos). */
export const formatMmInt = (v: Mm) => `${Math.round(v)} mm`;

/** 12.9 → "12,9" */
export const formatPct = (v: number) => String(Math.round(v * 10) / 10).replace(".", ",");

/** "1,5" ou "1.5" → 1.5; texto inválido → NaN */
export const parseDecimal = (s: string) => (s.trim() === "" ? NaN : Number(s.trim().replace(",", ".")));

/** 1.5 → "1,5" */
export const formatDecimal = (v: number, digits = 2) =>
  String(Math.round(v * 10 ** digits) / 10 ** digits).replace(".", ",");
