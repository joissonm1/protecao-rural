// Capturas a 1440 px para comparar com design/screenshots/. Uso:
//   PLAYWRIGHT_EXECUTABLE_PATH=/caminho/para/chrome npm run shoot -- <pasta-de-saída> [ecrã ...]
// O `npm run dev` tem de estar a correr (BASE_URL, por defeito http://localhost:3000).
// Sem PLAYWRIGHT_EXECUTABLE_PATH usa o Chromium que o próprio Playwright instalou.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined;
const [out = "capturas", ...only] = process.argv.slice(2);

/** nome, rota, texto a esperar antes de capturar */
const SCREENS = [
  ["G3-Produto", "/gestor/produto", "Impacto estimado"],
  ["G4-Carteira", "/gestor/carteira", "NS-PAR-2018-000250"],
  ["G5-Sinistros", "/gestor/sinistros", "SN-2019-000187"],
  ["G5-Sinistro", "/gestor/sinistros/SN-2019-000123", "Cálculo passo a passo"],
  ["G6-Pagamentos", "/gestor/pagamentos", "PG-2019-000152"],
  ["G7-Fontes", "/gestor/fontes", "Últimas observações gravadas"],
  ["G8-Auditoria", "/gestor/auditoria", "Cadeia íntegra"],
  ["G8-Auditoria-sinistro", "/gestor/auditoria?entidade=SINISTRO&id=SN-2019-000123", "SINISTRO_APROVADO"],
  ["G9-Demo", "/gestor/demo", "Repor a demonstração"],
];

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));

await page.goto(`${base}/entrar`);
await page.waitForTimeout(2000); // esperar pela hidratação antes de preencher
await page.locator("#em").fill("marta.ngola@nossa.demo");
await page.locator("#pw").fill("demo");
await page.getByRole("button", { name: /^entrar/i }).click();
await page.waitForURL("**/gestor");

for (const [name, route, ready] of SCREENS) {
  if (only.length && !only.includes(name)) continue;
  // Navegação por link do menu/Next, para manter o estado em memória (MSW e relógio).
  await page.evaluate((r) => window.next.router.push(r), route);
  await page.waitForURL(`**${route}`);
  await page.getByText(ready).first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  console.log("ok", name);
}
console.log(errors.length ? errors.join("\n") : "sem erros de consola");
await browser.close();
