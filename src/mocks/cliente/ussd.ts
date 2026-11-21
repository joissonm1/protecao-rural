/**
 * Motor do menu USSD (skill §6, design/screens/USSD-Simulador.dc.html). TS puro.
 * Convenção dos agregadores: `text` acumula as escolhas separadas por "*". Resposta "CON …" (continua)
 * ou "END …" (termina), ≤ 160 caracteres, SEM acentos. "0" sai em qualquer nível. Sessão de 180 s.
 * Usa o estado real do backend: simular, aderir (precisa de lavra registada), minha apólice, pagamentos.
 */
import type { ClientClaim, ClientDemoPhase, Farm, Kz, RainIndex, UssdRequest } from "../../types";
import type { FarmerRec, PolicyRec } from "./state";
import { USSD_MAX_CHARS, USSD_SERVICE_CODE, USSD_SESSION_MS } from "../../lib/cliente-constants";
import { kzAscii, normalizePhone, toAscii } from "./util";
import { payWhen, ussdNoPaySide, ussdTitle, type RiskDirection } from "../../lib/copy/direction";

export { USSD_MAX_CHARS, USSD_SERVICE_CODE, USSD_SESSION_MS };

/** Menu principal com o nome do seguro conforme a direcção do produto. */
export const ussdMenu = (d: RiskDirection) => `CON NOSSA RURAL - ${ussdTitle(d)}\n1. Simular\n2. Aderir\n3. Minha apolice\n4. Pagamentos\n0. Sair`;

export const USSD_TEXT = {
  menu: ussdMenu("SECA"),
  bye: "END Obrigado. NOSSA Seguros.",
  invalid: `END Opcao invalida. Marque ${USSD_SERVICE_CODE} de novo.`,
  expired: `END Sessao expirada. Marque ${USSD_SERVICE_CODE} de novo.`,
  noAccount: "END Nao tem conta. Registe-se na app ou no site da NOSSA.",
  noFarm: "END Sem lavra registada. Registe a lavra na app ou no site da NOSSA.",
  sent: "END Pagamento enviado. Vai receber SMS com o n.o da apolice.",
  failed: "END O pagamento nao foi feito. Nada foi descontado. Veja o saldo Unitel Money e tente de novo.",
  cancelled: "END Adesao cancelada. Nada foi pago.",
  noPolicy: "END Nao tem apolice. Marque 2 para aderir.",
};

export interface UssdDeps {
  realNow: () => number;
  sessions: Map<string, number>;
  lastCapital: Map<string, Kz>;
  farmerByPhone: (phone: string) => FarmerRec | null;
  capitalOptions: () => Kz[];
  premiumFor: (capital: Kz) => { total: Kz; farmer: Kz; sponsor: Kz };
  triggerMm: () => number;
  /** Direcção do risco do produto e meses da janela ("Dez-Mar") e fim ("31/3"), vindos do produto. */
  direction: () => RiskDirection;
  windowMonths: () => string;
  windowEnd: () => string;
  subscriptionOpen: () => boolean;
  subscriptionCloseLabel: () => string;
  nextOpenLabel: () => string;
  latestFarm: (f: FarmerRec) => (Farm & { farmerId: string }) | null;
  policyForFarm: (farmId: string) => PolicyRec | null;
  latestPolicy: (f: FarmerRec) => PolicyRec | null;
  adhere: (f: FarmerRec, farmId: string, capital: Kz) => { ok: boolean; code?: string };
  payPolicy: (f: FarmerRec, policyId: string) => { ok: boolean; code?: string };
  phase: () => ClientDemoPhase;
  rain: (policyId: string) => RainIndex;
  claim: (p: PolicyRec) => ClientClaim | null;
  premiumPaidRef: (policyId: string) => string | null;
}

/** Garante as regras do canal: ASCII, prefixo CON/END e ≤ 160 caracteres. */
export function finishUssd(screen: string): string {
  let out = toAscii(screen);
  if (!/^(CON|END) /.test(out)) out = `END ${out}`;
  return out.length > USSD_MAX_CHARS ? out.slice(0, USSD_MAX_CHARS) : out;
}

const mm = (v: number) => `${Math.round(v)} mm`;

export function runUssd(req: UssdRequest, d: UssdDeps): string {
  return finishUssd(screenFor(req, d));
}

function screenFor(req: UssdRequest, d: UssdDeps): string {
  const text = (req.text ?? "").trim();
  const t = d.realNow();
  const sid = req.sessionId ?? "";
  if (text === "") {
    d.sessions.set(sid, t);
    return ussdMenu(d.direction());
  }
  const started = d.sessions.get(sid);
  if (started === undefined) d.sessions.set(sid, t);
  else if (t - started > USSD_SESSION_MS) {
    d.sessions.delete(sid);
    return USSD_TEXT.expired;
  }

  const parts = text.split("*");
  if (parts[parts.length - 1] === "0") return USSD_TEXT.bye;
  const phone = normalizePhone(req.phoneNumber);
  const farmer = d.farmerByPhone(phone);
  const caps = d.capitalOptions();
  const T = d.triggerMm();
  const dir = d.direction();

  switch (parts[0]) {
    /* 1. Simular (não precisa de conta) */
    case "1": {
      if (parts.length === 1) return `CON Capital a segurar:\n${caps.map((c, i) => `${i + 1}. ${kzAscii(c)}`).join("\n")}`;
      const cap = caps[Number(parts[1]) - 1];
      if (parts.length > 2 || cap === undefined) return USSD_TEXT.invalid;
      d.lastCapital.set(phone, cap);
      const p = d.premiumFor(cap);
      return `END Premio ${kzAscii(p.total)}. Paga ${kzAscii(p.farmer)} (patrocinador paga o resto). Recebe se ${payWhen(dir, T)} (${d.windowMonths()}).`;
    }

    /* 2. Aderir: lavra registada → confirmar → pagar → SMS com a apólice */
    case "2": {
      if (!farmer) return USSD_TEXT.noAccount;
      const farm = d.latestFarm(farmer);
      if (!farm) return USSD_TEXT.noFarm;
      const existing = d.policyForFarm(farm.id);
      if (existing?.status === "ACTIVA") return `END Ja tem a apolice ${existing.id} ACTIVA para esta lavra nesta campanha.`;
      if (!d.subscriptionOpen())
        return `END As adesoes fecharam a ${d.subscriptionCloseLabel()}. A proxima campanha abre a ${d.nextOpenLabel()}.`;
      const capital = existing?.capital ?? d.lastCapital.get(phone) ?? caps[caps.length - 1];
      const toPay = existing?.premium.farmer ?? d.premiumFor(capital).farmer;
      if (parts.length === 1)
        return existing
          ? `CON Apolice ${existing.id} por pagar. Capital ${kzAscii(capital)}. Pagar ${kzAscii(toPay)}?\n1. Sim\n2. Nao`
          : `CON Lavra: ${farm.municipio}. Capital ${kzAscii(capital)}. Pagar ${kzAscii(toPay)}?\n1. Sim\n2. Nao`;
      if (parts.length > 2) return USSD_TEXT.invalid;
      if (parts[1] === "2") return USSD_TEXT.cancelled;
      if (parts[1] !== "1") return USSD_TEXT.invalid;
      const r = existing ? d.payPolicy(farmer, existing.id) : d.adhere(farmer, farm.id, capital);
      return r.ok ? USSD_TEXT.sent : USSD_TEXT.failed;
    }

    /* 3. Minha apólice */
    case "3": {
      if (parts.length > 1) return USSD_TEXT.invalid;
      if (!farmer) return USSD_TEXT.noAccount;
      const p = d.latestPolicy(farmer);
      if (!p) return USSD_TEXT.noPolicy;
      if (p.status === "PENDENTE_PAGAMENTO")
        return `END Apolice ${p.id} por pagar: ${kzAscii(p.premium.farmer)}. Marque 2 para pagar.`;
      const phase = d.phase();
      if (phase === "ADESAO") return `END Apolice ${p.id} ${p.status}. Cobertura 1/12 a 31/3. Limite ${T} mm.`;
      const r = d.rain(p.id);
      if (phase === "EPOCA")
        return `END Apolice ${p.id} ${p.status}. Chuva desde 1/12: ${mm(r.accumulatedMm)} (normal ${Math.round(r.normalToDateMm)}). Limite ${T} mm.`;
      return `END Apolice ${p.id} ${p.status}. Chuva de 1/12 a 31/3: ${mm(r.accumulatedMm)}. Limite ${T} mm.`;
    }

    /* 4. Pagamentos */
    case "4": {
      if (parts.length > 1) return USSD_TEXT.invalid;
      if (!farmer) return USSD_TEXT.noAccount;
      const p = d.latestPolicy(farmer);
      if (!p) return "END Sem pagamentos.";
      if (!p.farmerPaid) return `END Premio de ${kzAscii(p.premium.farmer)} por pagar. Marque 2 para pagar.`;
      const c = d.claim(p);
      if (c?.amount && c.payment) {
        const st = c.payment.status === "CONFIRMADO" ? "CONFIRMADA" : "ENVIADA";
        return `END Indemnizacao ${kzAscii(c.amount)} ${st}.${c.payment.reference ? ` Ref. ${c.payment.reference}.` : ""}`;
      }
      if (c) return `END Sem indemnizacao: choveu ${mm(c.rainMm ?? 0)}, ${ussdNoPaySide(dir)}.`;
      const ref = d.premiumPaidRef(p.id);
      return `END Premio ${kzAscii(p.premium.farmer)} pago${ref ? ` (Ref. ${ref})` : ""}. Indemnizacao so depois de ${d.windowEnd()}, se ${payWhen(dir, T)}.`;
    }

    default:
      return USSD_TEXT.invalid;
  }
}
