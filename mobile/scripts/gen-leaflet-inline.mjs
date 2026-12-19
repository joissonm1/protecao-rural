// Gera src/components/farm/leaflet-inline.ts com o Leaflet (BSD-2) em texto, para o mapa Android
// numa WebView sem CDN (decisão 140). Correr depois de actualizar o pacote leaflet:
//   node scripts/gen-leaflet-inline.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const dir = require.resolve("leaflet/package.json").replace(/package\.json$/, "dist/");
const { version } = require("leaflet/package.json");
const js = readFileSync(dir + "leaflet.js", "utf8");
const css = readFileSync(dir + "leaflet.css", "utf8");
const out =
  `// Gerado por scripts/gen-leaflet-inline.mjs a partir de leaflet@${version} (BSD-2-Clause). Não editar à mão.\n` +
  `export const LEAFLET_VERSION = ${JSON.stringify(version)};\n` +
  `export const LEAFLET_JS = ${JSON.stringify(js)};\n` +
  `export const LEAFLET_CSS = ${JSON.stringify(css)};\n`;
writeFileSync(new URL("../src/components/farm/leaflet-inline.ts", import.meta.url), out);
console.log(`leaflet-inline.ts: leaflet@${version}, ${(out.length / 1024).toFixed(0)} KB`);
