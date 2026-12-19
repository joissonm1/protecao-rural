import type { ClientPolicy, Farmer, PolicyStatus } from "@shared/types";
import { API_MOCKING } from "@/api/config";
import { colors } from "@/theme";
import { formatDateTimeWat, formatDateWat } from "./dates";
import { formatDecimal, formatKzApp } from "./money";
import { paySide, productHeading } from "@shared/lib/copy/direction";

const STATUS: Record<PolicyStatus, string> = {
  ACTIVA: "Activa",
  PENDENTE_PAGAMENTO: "Pendente pagamento",
  EM_ANALISE: "Em análise",
  ENCERRADA: "Encerrada",
  CANCELADA: "Cancelada",
};

const esc = (s: string | number) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const row = (k: string, v: string) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`;

/**
 * HTML da apólice para o expo-print (C5 "Descarregar PDF"). Tudo vem da API; documento sempre mascarado.
 * Inclui: quem, lavra, capital, prémio e quem paga, janela, limiares, fórmula, fontes, aceitação (RN-20).
 */
export function policyHtml(p: ClientPolicy, farmer: Farmer | null): string {
  const span = p.triggerMm - p.exitMm;
  return `<!doctype html><html lang="pt"><head><meta charset="utf-8"><title>${esc(p.id)}</title>
<style>
  body{font-family:-apple-system,Roboto,Helvetica,Arial,sans-serif;color:${colors.text};margin:32px;font-size:13px}
  h1{color:${colors.primary};font-size:22px;margin:0 0 4px}
  h2{font-size:14px;margin:22px 0 6px;color:${colors.primary};text-transform:uppercase;letter-spacing:.06em}
  .muted{color:${colors.text2}}
  .demo{background:${colors.warningBg};color:${colors.warningFg};padding:6px 10px;border-radius:6px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:11px;display:inline-block}
  table{width:100%;border-collapse:collapse}
  th{text-align:left;font-weight:600;color:${colors.text2};width:42%;padding:5px 0;border-bottom:1px solid ${colors.borderSubtle}}
  td{padding:5px 0;border-bottom:1px solid ${colors.borderSubtle};font-variant-numeric:tabular-nums}
  .box{border:1px solid ${colors.border};border-radius:10px;padding:12px;margin-top:8px;line-height:1.5}
</style></head><body>
${API_MOCKING ? `<p class="demo">Simulado · valores de demonstração</p>` : ""}
<h1>Apólice ${esc(p.id)}</h1>
<p class="muted">NOSSA Seguros · Protecção Rural · ${esc(productHeading(p.direction, p.crop))} · produto ${esc(p.productVersion)}</p>

<h2>Segurado</h2>
<table>
${farmer ? row("Nome", farmer.name) + row("Telefone", `+244 ${farmer.phone}`) + row("Documento", farmer.documentMasked) : ""}
${row("Lavra", `${p.farm.municipio} · ${formatDecimal(p.farm.areaHa)} ha · ${p.crop.toLowerCase()}`)}
${row("Coordenadas", `${formatDecimal(p.farm.lat, 4)}, ${formatDecimal(p.farm.lon, 4)} · píxel ${p.farm.pixel}`)}
</table>

<h2>Cobertura</h2>
<table>
${row("Estado", STATUS[p.status])}
${row("Capital seguro", formatKzApp(p.capital))}
${row("Período medido", `${formatDateWat(p.windowStart)} a ${formatDateWat(p.windowEnd)}`)}
${row(`Recebe se chover ${paySide(p.direction) === "abaixo" ? "menos" : "mais"} de`, `${p.triggerMm} mm`)}
${row("Recebe o capital todo abaixo de", `${p.exitMm} mm`)}
${row("Fonte que decide", p.primarySource)}
${row("Fonte de confirmação", p.confirmationSource)}
</table>
<div class="box">Indemnização = capital × (${p.triggerMm} − chuva) ÷ ${span}, entre 0 e o capital, arredondada ao kwanza por defeito.
O seguro paga sozinho, sem peritagem. Medimos a chuva da zona, não da lavra: se perder a colheita e não receber, pode reclamar e o caso é analisado.</div>

<h2>Prémio</h2>
<table>
${row("Prémio total", formatKzApp(p.premium.total))}
${row("Parte do agricultor", `${formatKzApp(p.premium.farmer)} · ${p.premium.farmerPaid ? "paga" : "por pagar"}`)}
${row("Parte do patrocinador", `${formatKzApp(p.premium.sponsor)} · ${p.premium.sponsorPaid ? "paga" : "a receber"}`)}
</table>

<h2>Registo</h2>
<table>
${p.acceptance ? row("Condições aceites", `${formatDateTimeWat(p.acceptance.at, " ")} · versão ${p.acceptance.termsVersion}`) : ""}
${p.issuedAt ? row("Emitida", formatDateTimeWat(p.issuedAt, " ")) : ""}
${row("Documento gerado", formatDateTimeWat(new Date().toISOString(), " "))}
</table>
</body></html>`;
}
