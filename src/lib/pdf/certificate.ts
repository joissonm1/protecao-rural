/**
 * Certificado da apólice (decisão 166): uma página A4 com a identidade da NOSSA (azul-marinho, verde e branco),
 * igual na web (página de impressão, «Guardar como PDF») e na app (expo-print). Substitui o PDF do backend no
 * cliente, que era texto corrido sem acentos nem cores. Tudo vem da apólice da API; nada se calcula além da
 * tabela, que usa a mesma curva do simulador e da API (payout.ts, SPEC §3.2).
 *
 * Código partilhado com a app: TypeScript puro, sem pacotes (ver mobile/metro.config.js). O QR chega já
 * calculado (`qr`, matriz de módulos) porque o gerador é um pacote.
 */
import type { ClientPolicy, PlainExplanation, PolicyStatus } from "../../types";
import { payoutKz } from "../../components/domain/payout";
import { pctOfNormalText, stepRowsFromTiers } from "../payout-steps";
import { COVERAGE_REGIONS, provinciaOf } from "../geo/coverage";
import { cropName, productHeading } from "../copy/direction";

export interface CertificateInput {
  policy: ClientPolicy;
  holder: { name: string; phone?: string | null; document?: string | null };
  explanation?: PlainExplanation | null;
  /** Matriz do QR (true = módulo escuro) para `verifyUrl`. */
  qr?: boolean[][] | null;
  verifyUrl: string;
  /** Logótipo da NOSSA (URL ou data URI). */
  logoSrc?: string;
  /** Marca «Dados de demonstração» (regra 11). */
  demo?: boolean;
}

/* Cores da decisão 156 (src/lib/tokens.ts), repetidas aqui porque o HTML do PDF não lê o Tailwind. */
const C = {
  green: "#3b7a16",
  tint: "#eaf3dc",
  blue: "#143057",
  ink: "#0c1f3a",
  lime: "#9ac93e",
  bg: "#f5f8f3",
  border: "#d5dfd0",
  muted: "#4d5f78",
  white: "#ffffff",
};

const STATUS: Record<PolicyStatus, string> = {
  ACTIVA: "Activa",
  PENDENTE_PAGAMENTO: "Por pagar",
  EM_ANALISE: "Em análise",
  ENCERRADA: "Encerrada",
  CANCELADA: "Cancelada",
};

const esc = (s: string | number) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Milhares com espaço fino (regra 6). */
const int = (v: number) => String(Math.floor(Math.abs(v))).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
const kz = (v: number) => `${int(v)} Kz`;
const dec = (v: number, d = 1) => v.toFixed(d).replace(".", ",");

/** Data em hora de Angola (UTC+1, sem horário de Verão), dd/mm/aaaa (regra 7). */
function date(iso: string | null | undefined, withTime = false): string {
  if (!iso) return "n/d";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "n/d";
  const d = new Date(t + 3_600_000);
  const p = (n: number) => String(n).padStart(2, "0");
  const day = `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
  return withTime ? `${day} · ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}` : day;
}

const LEVELS = ["leve", "moderada", "severa", "máxima"] as const;
const SEVERITY_WORD: Record<string, string> = { SEM_EVENTO: "sem pagamento", LEVE: "leve", MODERADA: "moderada", SEVERA: "severa", MAXIMA: "máxima" };

/** Tabela de indemnização: o limite (0 Kz), os escalões intermédios e o máximo. Seca e excesso. */
export function certificateTable(p: ClientPolicy): { rain: string; level: string; pay: number }[] {
  // Anexo A.5: os degraus em % da normal, com os mm da estação da lavra (decisão 174).
  if (p.pctTiers?.length && p.triggerMm > 0) {
    const excessT = p.direction === "EXCESSO";
    return stepRowsFromTiers(p.capital, p.triggerMm, p.pctTiers, excessT).map((r, i) => ({
      rain: r.pctOfNormal !== undefined ? `${r.label} (${pctOfNormalText(r.pctOfNormal)})` : r.label,
      level: i === 0 ? "sem pagamento" : (r.severity ? SEVERITY_WORD[r.severity] : LEVELS[Math.min(3, i - 1)]),
      pay: r.payout,
    }));
  }
  const T = p.triggerMm;
  const E = p.exitMm;
  const steps = p.curveSteps && p.curveSteps > 1 ? p.curveSteps : 4;
  const curve = p.curve ?? "LINEAR";
  const excess = E > T;
  const rows = [{ rain: `${dec(T, 0)} mm ou ${excess ? "menos" : "mais"}`, level: "sem pagamento", pay: 0 }];
  for (let k = 1; k <= steps; k++) {
    const exact = T + ((E - T) * k) / steps; // calcula-se com o valor exacto; só o texto arredonda
    const mm = Math.round(exact);
    const level = LEVELS[Math.min(3, Math.ceil((k / steps) * 4) - 1)];
    rows.push({
      rain: k === steps ? `${mm} mm ou ${excess ? "mais" : "menos"}` : `${mm} mm`,
      level,
      // Linear: o valor da chuva impressa. Escalões: o limite exacto do degrau (arredondar mudava de degrau).
      pay: payoutKz(p.capital, curve === "ESCALOES" ? exact : mm, T, E, curve, steps),
    });
  }
  return rows;
}

/** QR em SVG com os módulos em azul NOSSA. */
function qrSvg(m: boolean[][] | null | undefined, size: number): string {
  if (!m?.length) return "";
  const n = m.length;
  const q = 2; // margem em módulos
  let d = "";
  m.forEach((row, y) => row.forEach((on, x) => (on ? (d += `M${x + q} ${y + q}h1v1h-1z`) : null)));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${n + 2 * q} ${n + 2 * q}" shape-rendering="crispEdges" role="img" aria-label="Código QR para verificar"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="${C.blue}"/></svg>`;
}

/** Mapa simples da zona (contornos ilustrativos, decisão 40) com o ponto da lavra. Sem imagens externas. */
function mapSvg(p: ClientPolicy, w: number, h: number): string {
  const prov = p.farm.provincia || provinciaOf(p.farm.municipio);
  // Só as zonas activas da província (círculos das estações); a província em breve não entra no certificado.
  const regions = COVERAGE_REGIONS.filter((r) => r.provincia === prov && r.status === "ACTIVA");
  const pts = regions.flatMap((r) => r.polygon).concat([[p.farm.lat, p.farm.lon]]);
  const lats = pts.map((x) => x[0]);
  const lons = pts.map((x) => x[1]);
  const [minLat, maxLat, minLon, maxLon] = [Math.min(...lats), Math.max(...lats), Math.min(...lons), Math.max(...lons)];
  const pad = 10;
  const s = Math.min((w - 2 * pad) / (maxLon - minLon || 1), (h - 2 * pad) / (maxLat - minLat || 1));
  const ox = (w - (maxLon - minLon) * s) / 2;
  const oy = (h - (maxLat - minLat) * s) / 2;
  const X = (lon: number) => ox + (lon - minLon) * s;
  const Y = (lat: number) => oy + (maxLat - lat) * s;
  const shapes = regions
    .map((r) => {
      const mine = r.municipio === p.farm.municipio && (!p.farm.referencePoint || r.referencePoint === p.farm.referencePoint);
      const d = r.polygon.map(([la, lo], i) => `${i ? "L" : "M"}${X(lo).toFixed(1)} ${Y(la).toFixed(1)}`).join("") + "Z";
      const cx = r.polygon.reduce((a, [, lo]) => a + X(lo), 0) / r.polygon.length;
      const cy = r.polygon.reduce((a, [la]) => a + Y(la), 0) / r.polygon.length;
      return `<path d="${d}" fill="${mine ? C.tint : C.bg}" stroke="${mine ? C.green : C.border}" stroke-width="${mine ? 1.5 : 1}"/>
<text x="${cx.toFixed(1)}" y="${(cy + (mine ? 16 : 4)).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="${mine ? 700 : 400}" fill="${mine ? C.green : C.muted}">${esc(r.referencePoint ?? r.municipio)}</text>`;
    })
    .join("");
  const fx = X(p.farm.lon);
  const fy = Y(p.farm.lat);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Mapa da zona com a lavra em ${esc(p.farm.municipio)}">
<rect width="${w}" height="${h}" rx="10" fill="#fff"/>${shapes}
<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="7" fill="${C.lime}" opacity=".55"/><circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="3.6" fill="${C.blue}" stroke="#fff" stroke-width="1.2"/></svg>`;
}

/** Ícones de traço (estilo lucide, 1,75) desenhados inline para o PDF não depender de fontes de ícones. */
const icon = (paths: string) =>
  `<svg class="ic" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const I = {
  user: icon('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  pin: icon('<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
  rain: icon('<path d="M7 16a5 5 0 1 1 1-9.9A6 6 0 0 1 19 9a4 4 0 0 1-1 7.9"/><path d="M9 19l-1 2M13 19l-1 2M17 19l-1 2"/>'),
  calc: icon('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>'),
  shield: icon('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
};

export function certificateHtml(input: CertificateInput): string {
  const { policy: p, holder, explanation, demo } = input;
  const excess = p.exitMm > p.triggerMm;
  const heading = productHeading(p.direction, p.crop);
  const prov = p.farm.provincia || provinciaOf(p.farm.municipio);
  const share = p.premium.total > 0 ? Math.round((p.premium.farmer / p.premium.total) * 100) : 0;
  const tiers = p.pctTiers?.length ? p.pctTiers : null;
  const summary =
    explanation?.summary ??
    (tiers
      ? `Se de ${date(p.windowStart)} a ${date(p.windowEnd)} chover ${excess ? "mais" : "menos"} de ${dec(p.triggerMm, 1)} mm (${pctOfNormalText(tiers[0].limitPct)}) na estação de referência da sua lavra, recebe dinheiro no telemóvel, sem pedir nada.`
      : null) ??
    `Se de ${date(p.windowStart)} a ${date(p.windowEnd)} chover ${excess ? "mais" : "menos"} de ${dec(p.triggerMm, 0)} mm na zona da sua lavra, recebe dinheiro no telemóvel, sem pedir nada. Com ${dec(p.exitMm, 0)} mm ou ${excess ? "mais" : "menos"}, recebe o capital todo.`;
  const formula =
    (tiers && p.normalMm
      ? `I = chuva ÷ ${dec(p.normalMm, 0)} mm (normal) × 100 · ${tiers.map((t) => `I ${excess ? ">" : "<"} ${t.limitPct}% → ${t.payoutPct}%`).join(" · ")}`
      : null) ??
    explanation?.calculation.formula ??
    (excess
      ? `Valor = capital × (chuva − ${dec(p.triggerMm, 0)}) ÷ (${dec(p.exitMm, 0)} − ${dec(p.triggerMm, 0)})`
      : `Valor = capital × (${dec(p.triggerMm, 0)} − chuva) ÷ (${dec(p.triggerMm, 0)} − ${dec(p.exitMm, 0)})`);
  const stepped = p.curve === "ESCALOES";
  const table = certificateTable(p)
    .map(
      (r, i, all) =>
        `<tr class="${i === 0 ? "zero" : i === all.length - 1 ? "max" : ""}"><td>${esc(r.rain)}</td><td>${esc(r.level)}</td><td class="num">${kz(r.pay)}</td></tr>`,
    )
    .join("");
  const ok = p.status === "ACTIVA" || p.status === "ENCERRADA";

  return `<!doctype html><html lang="pt-AO"><head><meta charset="utf-8"><title>Apólice ${esc(p.id)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body { font-family: "Atkinson Hyperlegible Next", "Atkinson Hyperlegible", -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: ${C.blue}; font-size: 11.5px; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .page { width: 210mm; min-height: 297mm; margin: 0 auto; display: flex; flex-direction: column; }
  .num, .tab { font-variant-numeric: tabular-nums; }
  h1, h2, .display { font-family: "Bricolage Grotesque", -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; letter-spacing: -0.01em; }
  .band { background: ${C.blue}; color: #fff; padding: 22px 28px 20px; display: flex; align-items: center; gap: 16px; }
  .logo { background: #fff; border-radius: 8px; padding: 6px 10px; display: flex; align-items: center; }
  .logo img { height: 34px; width: auto; display: block; }
  .brand small { display: block; color: ${C.lime}; font-weight: 700; font-size: 9px; letter-spacing: .14em; text-transform: uppercase; }
  .brand b { font-size: 15px; }
  .band .right { margin-left: auto; text-align: right; }
  .band .right small { display: block; font-size: 9px; letter-spacing: .14em; text-transform: uppercase; color: #cfe0f2; }
  .band .right .id { font-size: 24px; font-weight: 800; color: #fff; }
  .stripe { height: 5px; background: ${C.lime}; }
  .main { padding: 22px 28px 20px; display: flex; flex-direction: column; gap: 16px; flex: 1; }
  .hero { display: grid; grid-template-columns: 1.25fr 1fr; gap: 14px; }
  .card { border: 1px solid ${C.border}; border-radius: 12px; padding: 15px 17px; background: #fff; }
  .hero .cap { background: ${C.tint}; border-color: ${C.tint}; }
  .label { display: flex; align-items: center; gap: 6px; font-size: 9px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: ${C.muted}; margin-bottom: 4px; }
  .label .ic { color: ${C.green}; }
  .big { font-size: 36px; font-weight: 800; color: ${C.green}; line-height: 1.05; }
  .chip { display: inline-flex; align-items: center; gap: 5px; border-radius: 6px; padding: 3px 8px; font-weight: 700; font-size: 9.5px; }
  .chip.ok { background: ${C.green}; color: #fff; }
  .chip.wait { background: ${C.bg}; color: ${C.blue}; border: 1px solid ${C.border}; }
  .bar { display: flex; height: 10px; border-radius: 5px; overflow: hidden; margin: 12px 0 10px; background: ${C.bg}; }
  .bar i { display: block; height: 100%; }
  .legend { display: flex; justify-content: space-between; gap: 8px; }
  .legend b { display: block; font-size: 15px; }
  .dot { display: inline-block; width: 7px; height: 7px; border-radius: 2px; margin-right: 4px; vertical-align: middle; }
  .muted { color: ${C.muted}; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 5px 12px; }
  dt { color: ${C.muted}; }
  dd { margin: 0; font-weight: 600; }
  .farm { display: grid; grid-template-columns: 1fr 170px; gap: 10px; align-items: center; }
  .summary { font-size: 13.5px; line-height: 1.55; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: ${C.muted}; padding: 6px 10px; border-bottom: 1px solid ${C.border}; }
  td { padding: 8px 10px; border-bottom: 1px solid ${C.bg}; }
  td.num, th.num { text-align: right; font-weight: 700; }
  tr.zero td { color: ${C.muted}; }
  tr.max td { background: ${C.tint}; color: ${C.green}; font-weight: 700; }
  .formula { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 10.5px; background: ${C.bg}; border-radius: 6px; padding: 8px 10px; margin: 8px 0; }
  .foot { margin-top: auto; display: grid; grid-template-columns: auto 1fr; gap: 18px; align-items: center; padding: 16px 28px; border-top: 1px solid ${C.border}; background: ${C.bg}; }
  .foot .qr svg { display: block; border-radius: 6px; }
  .demo { background: ${C.blue}; color: #fff; text-align: center; font-size: 8.5px; letter-spacing: .1em; text-transform: uppercase; padding: 5px; }
  .ic { flex: none; }
</style></head><body><div class="page">
  <header class="band">
    ${input.logoSrc ? `<span class="logo"><img src="${esc(input.logoSrc)}" alt="NOSSA Seguros"></span>` : ""}
    <div class="brand"><small>NOSSA Seguros</small><b class="display">Protecção Rural</b></div>
    <div class="right"><small>Certificado de apólice</small><div class="id display tab">${esc(p.id)}</div></div>
  </header>
  <div class="stripe"></div>

  <main class="main">
    <section class="hero">
      <div class="card cap">
        <div class="label">${I.shield} ${esc(heading)}</div>
        <div class="muted">Capital seguro: pode receber até</div>
        <div class="big display tab">${kz(p.capital)}</div>
        <div style="margin-top:8px">
          <span class="chip ${ok ? "ok" : "wait"}">${ok ? "✓ " : ""}${esc(STATUS[p.status])}</span>
          <span class="muted" style="margin-left:6px">Protegida de ${date(p.windowStart)} a ${date(p.windowEnd)}</span>
        </div>
      </div>
      <div class="card">
        <div class="label">Prémio total · <span class="tab">${kz(p.premium.total)}</span></div>
        <div class="bar"><i style="width:${share}%;background:${C.green}"></i><i style="width:${100 - share}%;background:${C.blue}"></i></div>
        <div class="legend tab">
          <div><span class="dot" style="background:${C.green}"></span>Você ${p.premium.farmerPaid ? "pagou" : "paga"}<b>${kz(p.premium.farmer)}</b></div>
          <div style="text-align:right"><span class="dot" style="background:${C.blue}"></span>Patrocinador<b>${kz(p.premium.sponsor)}</b></div>
        </div>
      </div>
    </section>

    <section class="grid2">
      <div class="card">
        <div class="label">${I.user} Segurado</div>
        <dl>
          <dt>Nome</dt><dd>${esc(holder.name || "n/d")}</dd>
          ${holder.phone ? `<dt>Telefone</dt><dd class="tab">${esc(holder.phone)}</dd>` : ""}
          ${holder.document ? `<dt>Documento</dt><dd class="tab">${esc(holder.document)}</dd>` : ""}
          <dt>Emitida</dt><dd class="tab">${date(p.issuedAt, true)}</dd>
          ${p.acceptance ? `<dt>Condições</dt><dd class="tab">aceites a ${date(p.acceptance.at)} · versão ${esc(p.acceptance.termsVersion)}</dd>` : ""}
        </dl>
      </div>
      <div class="card farm">
        <div>
          <div class="label">${I.pin} Lavra</div>
          <dl>
            <dt>Local</dt><dd>${esc(p.farm.municipio)}, ${esc(prov)}</dd>
            <dt>Área</dt><dd class="tab">${dec(p.farm.areaHa, 1)} ha</dd>
            <dt>Cultura</dt><dd>${esc(cropName(p.crop))}</dd>
            <dt>Ponto</dt><dd class="tab">${dec(p.farm.lat, 4)}, ${dec(p.farm.lon, 4)}</dd>
            ${p.farm.referencePoint ? `<dt>Estação</dt><dd>${esc(p.farm.referencePoint)}</dd>` : ""}
            ${p.normalMm ? `<dt>Chuva normal</dt><dd class="tab">${dec(p.normalMm, 0)} mm</dd>` : ""}
          </dl>
        </div>
        ${mapSvg(p, 170, 132)}
      </div>
    </section>

    <section class="card">
      <div class="label">${I.rain} Quando recebe</div>
      <p class="summary" style="margin:0 0 8px">${esc(summary)}</p>
      <table class="tab">
        <thead><tr><th>Se chover na época</th><th>Nível</th><th class="num">Recebe</th></tr></thead>
        <tbody>${table}</tbody>
      </table>
      <p class="muted" style="margin:6px 0 0">Não cobre pragas, doenças, ${p.direction === "SECA" ? "cheias, " : ""}roubo nem gado. O seguro mede a chuva da zona, não a da lavra: se perder a colheita e não receber, pode reclamar e o caso é analisado.</p>
    </section>

    <section class="card">
      <div class="label">${I.calc} Ver cálculo e fontes</div>
      <div class="formula">${esc(formula)}${stepped && !tiers ? ` · por escalões (${p.curveSteps ?? 4})` : ""} · arredondado ao kwanza por defeito</div>
      <div>A chuva que decide vem de <b>${esc(p.primarySource)}</b> e é confirmada pelo <b>${esc(p.confirmationSource)}</b>. Versão do produto: ${esc(p.productVersion)}, fixada na emissão.</div>
    </section>
  </main>

  <footer class="foot">
    <div class="qr">${qrSvg(input.qr, 92)}</div>
    <div>
      <div class="display" style="font-size:13px;font-weight:800">Pode verificar este documento</div>
      <div class="muted">Aponte a câmara ao código ou abra <b class="tab">${esc(input.verifyUrl.replace(/^https?:\/\//, ""))}</b>. Cada pagamento desta apólice traz um recibo que qualquer pessoa pode conferir.</div>
      ${p.issuanceRef ? `<div class="muted tab" style="margin-top:4px">Referência de emissão: ${esc(p.issuanceRef)}</div>` : ""}
      <div class="muted" style="margin-top:4px">Protótipo do Hackathon NOSSA Seguros · ITEL 2026. Não é uma apólice real nem um documento oficial da NOSSA Seguros.</div>
    </div>
  </footer>
  ${demo ? `<div class="demo">Dados de demonstração</div>` : ""}
</div></body></html>`;
}
