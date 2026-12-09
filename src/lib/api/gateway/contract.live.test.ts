// @vitest-environment node
/**
 * Contrato front ↔ backend (decisão 136). Os tipos de `src/types` são escritos à mão (o OpenAPI do backend
 * não descreve as respostas), por isso uma mudança de campo no backend partia os ecrãs sem aviso.
 * Este teste corre o próprio gateway contra uma API real e falha se algum valor traduzido sair
 * `undefined` onde é obrigatório, `NaN`, infinito, «undefined»/«NaN» em texto ou uma data inválida.
 *
 *   npm run test:contract                                   (API de produção)
 *   CONTRACT_API_URL=http://localhost:4000/api/v1 npm run test:contract
 *
 * Precisa de CONTRACT_MANAGER_EMAIL e CONTRACT_MANAGER_PASSWORD no ambiente (nunca no código): o portal entra
 * com elas e o cliente entra com o código por SMS de demonstração, que só o Gestor lê (/demo/sms-outbox, G9).
 * Sem elas, só corre a parte pública.
 * Só lê: não cria apólices, não paga, não mexe no relógio.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { createGateway, type Gateway } from "./index";

const API = process.env.CONTRACT_API_URL;
const CLIENT_PHONE = process.env.CONTRACT_CLIENT_PHONE ?? "+244900000003";
const MANAGER_EMAIL = process.env.CONTRACT_MANAGER_EMAIL;
const MANAGER_PASSWORD = process.env.CONTRACT_MANAGER_PASSWORD;

type Problem = string;

/** Percorre a resposta e junta os valores que um ecrã mostraria mal. */
function problems(value: unknown, path = "$", out: Problem[] = []): Problem[] {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) out.push(`${path} = ${value}`);
  } else if (typeof value === "string") {
    if (/^(undefined|null|NaN|Invalid Date)$/.test(value) || value.includes("[object Object]")) out.push(`${path} = "${value}"`);
    if (/(At|Date|By)$/.test(path.split(".").pop() ?? "") && value && Number.isNaN(Date.parse(value))) out.push(`${path} data inválida "${value}"`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => problems(v, `${path}[${i}]`, out));
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) problems(v, `${path}.${k}`, out);
  }
  return out;
}

/** Campos obrigatórios presentes (não `undefined`) num objecto ou em cada item de uma lista. */
function missing(value: unknown, keys: string[]): string[] {
  const items = Array.isArray(value) ? value : [value];
  return items.flatMap((it, i) =>
    keys.filter((k) => (it as Record<string, unknown> | null)?.[k] === undefined).map((k) => `[${i}].${k}`),
  );
}

async function call(gw: Gateway, path: string, token: string | null, method: "GET" | "POST" = "GET", body?: unknown) {
  const res = await gw.handle({ method, path, token, body });
  return res;
}

async function expectContract(gw: Gateway, path: string, token: string, required: string[] = []) {
  const res = await call(gw, path, token);
  expect(res.status, `${path} → ${JSON.stringify(res.body).slice(0, 300)}`).toBeLessThan(300);
  expect(problems(res.body), path).toEqual([]);
  if (required.length) expect(missing(res.body, required), path).toEqual([]);
  return res.body;
}

describe.skipIf(!API)(`contrato do gateway com ${API ?? "(CONTRACT_API_URL não definido)"}`, () => {
  const gw = createGateway(API ?? "", (...a) => fetch(...a));
  const hasManager = Boolean(MANAGER_EMAIL && MANAGER_PASSWORD);
  let managerToken = "";
  let clientToken = "";

  it("público: pedido de código por SMS e verificador de recibos", async () => {
    const otp = await call(gw, "/auth/otp/request", null, "POST", { phone: CLIENT_PHONE });
    expect(otp.status, JSON.stringify(otp.body)).toBeLessThan(300);
    expect(problems(otp.body)).toEqual([]);
    const verify = await call(gw, "/public/verify-receipt", null, "POST", {});
    expect(verify.status).toBe(400);
    expect(verify.body).toMatchObject({ code: expect.any(String), message: expect.any(String) });
  });

  describe.skipIf(!hasManager)("com sessão (CONTRACT_MANAGER_*)", () => {
    beforeAll(async () => {
      const login = await call(gw, "/auth/login", null, "POST", { email: MANAGER_EMAIL, password: MANAGER_PASSWORD });
      expect(login.status, JSON.stringify(login.body)).toBeLessThan(300);
      managerToken = (login.body as { token: string }).token;

      const otp = await call(gw, "/auth/otp/request", null, "POST", { phone: CLIENT_PHONE });
      expect(otp.status, JSON.stringify(otp.body)).toBeLessThan(300);
      const outbox = await call(gw, "/demo/sms-outbox", managerToken);
      const last9 = CLIENT_PHONE.replace(/\D/g, "").slice(-9);
      const sms = (outbox.body as { phone: string; code?: string }[]).find((m) => m.phone.replace(/\D/g, "").endsWith(last9) && m.code);
      expect(sms?.code, "código por SMS de demonstração na caixa do G9").toBeTruthy();
      const session = await call(gw, "/auth/otp/verify", null, "POST", { requestId: CLIENT_PHONE, code: sms!.code });
      expect(session.status, JSON.stringify(session.body)).toBeLessThan(300);
      expect(problems(session.body)).toEqual([]);
      clientToken = (session.body as { token: string }).token;
    }, 30_000);

    describe("cliente (C1–C8)", () => {
      it("produto activo (C3)", async () => {
        const p = (await expectContract(gw, "/products/active", clientToken, ["id", "version", "direction", "capitalOptions", "triggerMm", "exitMm"])) as {
          capitalOptions: number[];
        };
        expect(p.capitalOptions.length).toBeGreaterThan(0);
      });

      it("regiões e lavras (C2)", async () => {
        await expectContract(gw, "/farms/regions", clientToken);
        await expectContract(gw, "/farms", clientToken, ["id", "lat", "lon", "areaHa"]);
      });

      it("condições (C4)", async () => {
        await expectContract(gw, "/terms/current", clientToken);
      });

      it("apólices, chuva, pedidos e explicação (C5–C7)", async () => {
        const list = (await expectContract(gw, "/policies", clientToken, ["id"])) as { id: string }[];
        for (const { id } of list.slice(0, 3)) {
          const enc = encodeURIComponent(id);
          await expectContract(gw, `/policies/${enc}`, clientToken, ["id"]);
          await expectContract(gw, `/policies/${enc}/index`, clientToken, ["accumulatedMm", "triggerMm", "exitMm", "phase", "dekads"]);
          await expectContract(gw, `/policies/${enc}/claims`, clientToken);
          await expectContract(gw, `/policies/${enc}/explanation`, clientToken);
        }
      }, 60_000);

      it("avisos (C8)", async () => {
        await expectContract(gw, "/notifications", clientToken, ["id"]);
      });
    });

    describe("portal do gestor (G2–G10)", () => {
      for (const path of [
        "/me",
        "/admin/dashboard",
        "/admin/products",
        "/admin/policies",
        "/admin/claims",
        "/admin/payments",
        "/admin/sources",
        "/admin/sources/comparison",
        "/admin/indicators",
        "/catalog/products",
        "/admin/audit",
        "/demo/clock",
      ]) {
        it(path, async () => {
          await expectContract(gw, path, managerToken);
        }, 30_000);
      }
    });
  });
});
