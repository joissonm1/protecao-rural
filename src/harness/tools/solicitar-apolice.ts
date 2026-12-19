import { tool } from "ai";
import { z } from "zod";
import type { BiData } from "@mrbody/angofind";
import { angofind } from "@/lib/angofid";
import { SendSMS } from "@/lib/telcoSMS";
import { withToolLogging } from "./shared";

const IDENTIFIER = /^[a-zA-Z0-9]{5,20}$/;

export const solicitarApoliceInputSchema = z.object({
  identifier: z.string().trim().min(5).max(20)
    .regex(IDENTIFIER, "Número de BI/NIF inválido."),
  phoneNumber: z.string().trim().optional(),
  action: z.enum(["consultar", "ver_informacoes", "enviar_pedido"]).default("consultar"),
  confirmed: z.boolean().default(false),
});

function normalizePhone(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("00244")) digits = digits.slice(5);
  else if (digits.startsWith("244") && digits.length === 12) digits = digits.slice(3);
  return digits;
}

function maskPhone(value?: string | null): string {
  if (!value) return "Não disponível";
  const digits = value.replace(/\D/g, "");
  return digits.length < 4 ? "••••" : `••••••${digits.slice(-3)}`;
}

function maskEmail(value?: string | null): string {
  if (!value || !value.includes("@")) return "Não disponível";
  const [name, domain] = value.split("@");
  return `${name.slice(0, 1)}•••@${domain}`;
}

function getCustomerName(data: BiData): string {
  return data.nome_completo || data.denominacao || data.nome || "Cliente";
}

function getSafeProfile(data: BiData) {
  return {
    nome: getCustomerName(data),
    telefone: maskPhone(data.telemovel || data.numero_contacto),
    email: maskEmail(data.email),
    tipo: data.denominacao ? "Empresa" : "Particular",
  };
}

function buildRequestLog(identifier: string, phone: string, data: BiData) {
  const documentType = /[a-z]/i.test(identifier) ? "BI" : "NIF";
  return {
    event: "insurance.policy.requested",
    source: "LANDING_AGENT",
    phoneNumber: `244${phone}`,
    document: { type: documentType, number: identifier },
    customer: { name: getCustomerName(data), phoneNumber: `244${phone}` },
    request: { type: "policy", status: "pending", createdAt: new Date().toISOString() },
  };
}

export type SolicitarApoliceInput = z.infer<typeof solicitarApoliceInputSchema>;

export async function executeSolicitarApolice(input: SolicitarApoliceInput) {
  const { identifier, phoneNumber, action, confirmed } = input;
    try {
      if (!IDENTIFIER.test(identifier)) {
        return { ok: false, stage: "identifier", message: "BI/NIF inválido. Peça ao utilizador para introduzir entre 5 e 20 caracteres alfanuméricos." };
      }

      let data: BiData;
      try {
        const result = await angofind.getNif(identifier);
        if (!result || !Object.values(result).some((value) => value !== null && value !== undefined && String(value).trim())) {
          return { ok: false, stage: "lookup", message: "Documento não encontrado. Confirme o BI/NIF e tente novamente." };
        }
        data = result;
      } catch (error) {
        console.error("[solicitar_apolice:angofind]", error instanceof Error ? error.message : String(error));
        return { ok: false, stage: "lookup", message: "Não foi possível consultar o BI/NIF no AngoFind neste momento. Peça para tentar novamente mais tarde." };
      }

      const profile = getSafeProfile(data);

      if (action === "consultar" || action === "ver_informacoes") {
        return {
          ok: true,
          stage: "awaiting_phone_and_confirmation",
          profile,
          message: "Documento encontrado. Mostre apenas este resumo ao utilizador, peça o número de telemóvel angolano para contacto e pergunte se pretende avançar com o pedido. Não exponha data de nascimento, morada, filiação, NIF ou outros dados pessoais completos.",
        };
      }

      if (!phoneNumber) {
        return { ok: false, stage: "phone", profile, message: "Peça o número de telemóvel de contacto antes de continuar." };
      }

      const phone = normalizePhone(phoneNumber);
      if (!/^9\d{8}$/.test(phone)) {
        return { ok: false, stage: "phone", profile, message: "Número inválido. Peça um número angolano com 9 dígitos, começado por 9, ou no formato +244." };
      }

      if (!confirmed) {
        return {
          ok: true,
          stage: "awaiting_confirmation",
          profile,
          phoneNumber: `+244 ${phone}`,
          message: "Apresente o resumo do pedido e peça uma confirmação explícita antes de submeter. Não interprete silêncio ou intenção genérica como consentimento.",
        };
      }

      const payload = buildRequestLog(identifier, phone, data);
      console.info("[workflow:request-apolice] Pedido recebido:", JSON.stringify(payload));

      try {
        const customerName = getCustomerName(data);
        const smsMessage =
          "O seu pedido de apólice" +
          (customerName ? ` para ${customerName}` : "") +
          " foi aceite e registado pela Nossa Seguros. Em breve, um agente entrará em contacto consigo.";
        await SendSMS(`244${phone}`, smsMessage);
        console.info("[workflow:request-apolice] SMS de confirmação enviado.");
        return {
          ok: true,
          stage: "completed",
          requestStatus: "pending",
          message: "Pedido recebido e registado como pendente. Foi enviado um SMS de confirmação para o telemóvel indicado.",
        };
      } catch (error) {
        console.error("[workflow:request-apolice:sms]", error instanceof Error ? error.message : String(error));
        return {
          ok: true,
          stage: "completed",
          requestStatus: "pending",
          smsSent: false,
          message: "Pedido recebido e registado como pendente, mas não foi possível enviar o SMS de confirmação. Um agente deverá entrar em contacto.",
        };
      }
    } catch (error) {
      console.error("[ai-tool:solicitar_apolice]", error);
      return { ok: false, stage: "error", message: "Não foi possível processar o pedido. Tente novamente mais tarde." };
    }
}

export function solicitarApoliceTool() {
  return tool({
    description:
      "Conduz o pedido de apólice seguindo o workflow USSD: validar BI/NIF através do AngoFind, pedir o telemóvel de contacto, apresentar um resumo seguro dos dados encontrados, pedir confirmação explícita e só então registar o pedido e enviar SMS. Nunca submeta sem confirmed=true.",
    inputSchema: solicitarApoliceInputSchema,
    execute: withToolLogging("solicitar_apolice", executeSolicitarApolice),
  });
}
