// E2E do portal do cliente (C1–C8) com os mocks (MSW) do `npm run dev`. Uso:
//   npm run dev   (noutro terminal)
//   node scripts/e2e-cliente.mjs [pasta-de-capturas]
// Caminho feliz com um telefone novo + falhas: OTP errado, lavra fora da região, carteira a terminar em 000.
// Navega só dentro da app (sem recarregar): o estado do mock vive na página.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? "design/screenshots/cliente";
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("console", (m) => m.type() === "error" && !/tile\.openstreetmap|ERR_|Failed to load resource/.test(m.text()) && errors.push(`console: ${m.text()}`));

const results = [];
const step = async (name, fn) => {
  try {
    await fn();
    results.push(`ok   ${name}`);
    console.log("ok  ", name);
  } catch (e) {
    results.push(`FAIL ${name}: ${e.message.split("\n")[0]}`);
    console.log("FAIL", name, e.message);
    await page.screenshot({ path: `${out}/_falha-${name.replace(/\W+/g, "-")}.png`, fullPage: true });
    throw e;
  }
};
const shot = async (name, w = 390) => {
  await page.setViewportSize({ width: w, height: w === 390 ? 844 : 900 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
};
const both = async (name) => {
  await shot(name, 390);
  await shot(name, 1440);
  await page.setViewportSize({ width: 390, height: 844 });
};
const go = async (route) => {
  await page.evaluate((r) => window.next.router.push(r), route);
  await page.waitForURL(`**${route.split("?")[0]}*`);
};
const text = (t) => page.getByText(t).first().waitFor({ timeout: 15000 });

const phone = `93${String(Math.floor(Math.random() * 1e7)).padStart(7, "1")}`;
console.log("telefone", phone);

try {
  await step("C1 registo", async () => {
    await page.goto(`${base}/cliente/entrar`);
    await text("Proteja o seu massango contra a seca");
    await both("C1-Entrar");
    await page.getByLabel("Nome completo").fill("Teste Kalunga");
    await page.getByLabel("Número de telefone").fill(phone);
    await page.getByLabel("N.º do documento de identificação").fill("000000000CU000");
    await page.getByRole("button", { name: "Receber código por SMS" }).click();
    await page.waitForURL("**/cliente/codigo*");
  });

  let code = "";
  await step("C1b código na caixa de SMS simulada", async () => {
    const sms = page.getByRole("region", { name: "Caixa de SMS (simulada)" }).or(page.locator('section[aria-label="Caixa de SMS (simulada)"]'));
    await sms.getByText(/codigo e \d{6}/).first().waitFor({ timeout: 15000 });
    code = (await sms.getByText(/codigo e \d{6}/).first().textContent()).match(/codigo e (\d{6})/)[1];
    await both("C1b-Codigo");
  });

  await step("C1b OTP errado", async () => {
    const wrong = code.split("").map((d) => String((Number(d) + 1) % 10)).join("");
    await page.getByLabel("Algarismo 1").click();
    await page.keyboard.type(wrong, { delay: 30 });
    await text("Código errado. Tem mais 2 tentativas.");
    await both("C1b-Codigo-errado");
  });

  await step("C1b OTP certo → /lavra", async () => {
    await page.getByLabel("Algarismo 1").click();
    await page.keyboard.type(code, { delay: 30 });
    await page.waitForURL("**/lavra");
    await text("Massango (milheto)");
  });

  await step("C2 fora da região", async () => {
    await page.getByRole("button", { name: "Escrever as coordenadas à mão" }).click();
    await page.getByLabel("Latitude").fill("-15,0");
    await page.getByLabel("Longitude").fill("13,5");
    await page.getByLabel("Área (ha)").fill("1,5");
    await page.getByRole("button", { name: "Guardar lavra" }).click();
    await page.getByRole("heading", { name: "Região ainda não coberta" }).waitFor();
    await both("C2-Lavra-fora-da-regiao");
    await page.getByRole("button", { name: "Mudar o ponto no mapa" }).click();
  });

  await step("C2 lavra em Ombadja", async () => {
    const manual = page.getByLabel("Latitude");
    if (!(await manual.isVisible())) await page.getByRole("button", { name: "Escrever as coordenadas à mão" }).click();
    await page.getByLabel("Latitude").fill("-16,9");
    await page.getByLabel("Longitude").fill("14,8");
    await page.getByLabel("Área (ha)").fill("1,5");
    await text("Dentro da zona coberta.");
    await page.waitForTimeout(1500); // mosaicos do mapa
    await both("C2-Lavra");
    await page.getByRole("button", { name: "Guardar lavra" }).click();
    await page.waitForURL("**/simular");
  });

  await step("C3 simular 100 000", async () => {
    await page.getByText("100 000 Kz").first().click();
    await text("uma vez");
    await page.getByRole("link", { name: "Continuar para aderir" }).waitFor();
    await both("C3-Simular");
    await page.getByRole("link", { name: "Continuar para aderir" }).click();
    await page.waitForURL("**/adesao/**");
  });

  await step("C4 carteira a terminar em 000 falha", async () => {
    await text("Antes de aderir, leia com atenção");
    await page.getByLabel("Li e aceito as condições. Sei que o seguro mede a chuva da zona.").check();
    await both("C4-Adesao");
    await page.getByRole("button", { name: "Mudar" }).click();
    await page.getByLabel("Número da carteira Unitel Money").fill("923000000");
    await page.getByRole("button", { name: /^Pagar .* e aderir$/ }).click();
    await page.getByRole("heading", { name: "O pagamento não foi feito" }).waitFor({ timeout: 15000 });
    await both("C4-Pagamento-falhou");
  });

  await step("C4 tentar de novo → emitida", async () => {
    await page.getByRole("button", { name: "Tentar de novo" }).click();
    await page.getByLabel("Número da carteira Unitel Money").fill(phone);
    await page.getByRole("button", { name: /^Pagar .* e aderir$/ }).click();
    await page.waitForURL("**/emitida?apolice=*", { timeout: 15000 });
    await text("O seu massango está protegido");
    await both("C4b-ApoliceEmitida");
  });

  let policyId = "";
  await step("C5 apólice", async () => {
    await page.getByRole("link", { name: "Ver a minha apólice" }).click();
    await page.waitForURL("**/apolices/NS-PAR-*");
    policyId = decodeURIComponent(new URL(page.url()).pathname.split("/").pop());
    await text("Onde estamos");
    await both("C5-Apolice");
  });

  await step("C5 imprimir", async () => {
    await page.getByRole("link", { name: "Descarregar apólice (PDF)" }).click();
    await page.waitForURL("**/imprimir");
    await text("Condições aceites");
    await shot("C5-Apolice-imprimir", 1440);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("link", { name: "Voltar à apólice" }).click();
    await page.waitForURL(`**/apolices/${policyId}`);
  });

  await step("Fase Época → C6 chuva", async () => {
    await page.getByRole("button", { name: "Época" }).click();
    await page.getByRole("button", { name: "Época", pressed: true }).waitFor();
    await go(`/chuva/${policyId}`);
    await text("Por agora não há decisão de pagamento");
    const body = await page.locator("main").innerText();
    if (/vai receber/i.test(body)) throw new Error('"Vai receber" durante a época');
    await both("C6-Chuva");
  });

  await step("Início desktop (época)", async () => {
    await go("/cliente");
    await text("Quanto pode receber");
    await both("C-Web-Desktop-Inicio");
  });

  await step("Fase Resultado → C7 indemnização", async () => {
    await page.getByRole("button", { name: "Resultado" }).click();
    await page.getByRole("button", { name: "Resultado", pressed: true }).waitFor();
    await go("/notificacoes");
    await page.getByRole("region", { name: "Indemnização" }).first().waitFor();
    await text(/Vai receber/);
    await text(/Ref\. P-/);
    await both("C7-Avisos");
  });

  await step("C6 resultado", async () => {
    await go(`/chuva/${policyId}`);
    await text(/abaixo do limite\. Vai receber/);
    await shot("C6-Chuva-resultado", 390);
  });

  await step("C8 reclamação", async () => {
    await go("/reclamacao");
    await page.getByLabel("Explique em poucas palavras").fill("curto");
    await page.getByRole("button", { name: "Enviar reclamação" }).click();
    await text(/pelo menos/);
    await shot("C8-Reclamacao-texto-curto", 390);
    await page.getByLabel("Explique em poucas palavras").fill("Não choveu em Fevereiro na minha lavra. O massango secou.");
    await page.getByRole("button", { name: "Enviar reclamação" }).click();
    await page.getByRole("heading", { name: "Reclamação recebida" }).waitFor();
    await both("C8-Reclamacao-enviada");
  });

  await step("Início desktop (resultado)", async () => {
    await go("/cliente");
    await text("Quanto pode receber");
    await shot("C-Web-Desktop-Inicio-resultado", 1440);
    await page.setViewportSize({ width: 390, height: 844 });
  });

  await step("Sair", async () => {
    await page.getByRole("button", { name: "Sair" }).click();
    await page.waitForURL("**/cliente/entrar");
  });
} catch {
  // já registado em results
}

console.log("\n" + results.join("\n"));
console.log(errors.length ? `\nErros de consola:\n${errors.join("\n")}` : "\nsem erros de consola");
await browser.close();
process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
