/** Descarrega linhas como CSV (separador `;`, com BOM para o Excel abrir os acentos). */
export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const cell = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
  const body = rows.map((r) => r.map(cell).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿", body], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}
