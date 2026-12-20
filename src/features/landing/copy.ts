/**
 * Textos da landing (SPEC §5). Os números com fonte externa têm a referência ao lado,
 * para o Carlos validar (REV-07, DOC-13). Valores do produto NÃO vivem aqui: vêm da API.
 */

export const nav = [
  { href: "#topo", label: "Simular" },
  { href: "#como", label: "Como funciona" },
  { href: "#protecoes", label: "Protecções" },
  { href: "#confianca", label: "Confiança" },
  { href: "#app", label: "App" },
  { href: "#perguntas", label: "Perguntas" },
] as const;

export const ticker = [
  "Sem peritagem",
  "Paga no telemóvel",
  "Estação do INAMET e satélite",
  "Regras públicas",
  "Limites pela chuva normal da sua zona",
  "Recibo que qualquer pessoa pode verificar",
];

/** Secção 01 · O problema. `source` aparece em legenda por baixo de cada número. */
export const problem = [
  {
    value: "6",
    label: "estações do INAMET de referência no Cuanza Sul e no Icolo e Bengo",
    source: "Cela EEAC, Cela Bambuca, Gabela, Mussende (virtual), Quiminha e Zango, séries de 1991 a 2025 · Anexo A, decisões 174 e 176",
  },
  {
    value: "0",
    label: "visitas de peritagem para pagar uma indemnização",
    source: "Seguro paramétrico: decide pela chuva medida, não pela vistoria da lavra",
  },
  {
    value: "3",
    label: "canais para aderir e receber: app, web e USSD",
    source: "Muitos agricultores não têm smartphone · D-014",
  },
];

export const steps = [
  { title: "Registe a lavra", text: "Marque o sítio no mapa e diga a área. Leva dois minutos, no telemóvel ou por USSD." },
  { title: "Escolha a protecção", text: "Escolha a cultura e o capital. Vê logo quanto paga, quanto paga o patrocinador e quando recebe." },
  { title: "Medimos a chuva", text: "Estação do INAMET e satélite, confirmados por outra fonte independente. Pode acompanhar a chuva da sua zona." },
  { title: "Recebe no telemóvel", text: "Comparamos a chuva da época com a chuva normal da sua zona. Se passar o limite, o pagamento sai sozinho para a sua carteira móvel." },
];

export const trust = [
  { title: "Duas fontes", text: "A chuva que decide junta a estação do INAMET mais próxima e o satélite. Uma fonte independente confirma. Cada valor mostra de onde vem." },
  { title: "Sem pagamento às cegas", text: "Se as fontes discordarem ou faltarem dados, ninguém paga nem recusa sozinho: o caso vai para uma pessoa." },
  { title: "Cada decisão tem rasto", text: "Cada pagamento traz um recibo com a chuva, a regra e o valor. Qualquer pessoa pode refazer a conta e confirmar que não foi alterado." },
  { title: "Dizemos quando não paga", text: "As condições explicam também quando não há pagamento. O risco de base é dito, não escondido." },
];

export const partners = [
  { title: "Agricultores", text: "Protecção da colheita sem papéis nem vistorias. Adere e recebe no telemóvel, mesmo sem smartphone." },
  { title: "Cooperativas", text: "Inscrevem os membros, acompanham as apólices e ajudam na adesão por USSD." },
  { title: "Patrocinadores", text: "Pagam parte do prémio e vêem, com transparência, quantos agricultores protegeram e quanto foi pago." },
];

export const faq = [
  {
    q: "Preciso de alguém que venha ver a minha lavra?",
    a: "Não. O seguro decide pela chuva medida na sua zona. Não há peritagem nem vistoria.",
  },
  {
    q: "Como sei quanto choveu?",
    a: "Na app, na web ou por SMS vê a chuva acumulada desde o início da época, com a fonte de cada valor.",
  },
  {
    q: "E se chover na zona mas não na minha lavra?",
    a: "Pode acontecer: é o risco de base. Se perder a colheita e não receber, pode reclamar e o caso é analisado por uma pessoa.",
  },
  {
    q: "Onde já há seguro?",
    a: "No Cuanza Sul, nas zonas a menos de 20 km das estações do INAMET da Cela, da Gabela (Amboim) e de Mussende: milho, batata-doce e feijão (1.ª e 2.ª época). No Icolo e Bengo, a menos de 20 km das estações de Quiminha (Catete) e do Zango: mandioca, banana e citrinos contra o excesso de chuva em Março e Abril.",
  },
  {
    q: "Quanto custa?",
    a: "Depende do capital que escolher. O simulador acima mostra o prémio, a parte do patrocinador e a sua parte, com os valores do produto em vigor.",
  },
  {
    q: "Não tenho smartphone. Posso aderir?",
    a: "Pode. O menu USSD funciona em qualquer telemóvel e os avisos chegam por SMS.",
  },
  {
    q: "Quando recebo?",
    a: "Depois do fim da época: a chuva é avaliada 10 dias depois do fim do período e o pagamento sai logo a seguir, sem pedir papéis. O dinheiro vai para a sua carteira móvel e recebe um SMS.",
  },
];

/** Manifesto (linhas alternadas, ao estilo editorial). */
export const manifesto = [
  "Não mandamos peritos à lavra.",
  "Medimos a chuva, com a estação e o satélite.",
  "Escrevemos as regras antes da época.",
  "E quando a chuva falha, pagamos sem pedir papéis.",
];

/**
 * Faixa de instituições (decisão 112): organização do hackathon, workshop de 14/11 e fontes de dados.
 * Emblemas próprios em escudo, não os logótipos oficiais (excepto a NOSSA). Não implica parceria comercial.
 */
/**
 * Instituições do hackathon e fontes de dados (não implica parceria comercial). `logo`: ficheiro tirado do site oficial
 * de cada uma (decisão 158); `onDark`: logótipo branco, mostrado directamente sobre o azul. Sem `logo` (o site do INAMET
 * não está em linha), fica o escudo com o nome.
 */
export const institutions: readonly {
  short: string;
  name: string;
  logo?: { src: string; width: number; height: number; onDark?: boolean };
}[] = [
  { short: "ITEL", name: "Organização do hackathon", logo: { src: "/landing/instituicoes/itel.png", width: 83, height: 56 } },
  { short: "INAMET", name: "Meteorologia de Angola" },
  { short: "GGPEN", name: "Observação da Terra", logo: { src: "/landing/instituicoes/ggpen.png", width: 640, height: 389 } },
  { short: "CHIRPS", name: "Chuva por satélite (v3) · UCSB", logo: { src: "/landing/instituicoes/chc-ucsb.png", width: 900, height: 324 } },
  { short: "Copernicus", name: "ERA5-Land · confirmação independente", logo: { src: "/landing/instituicoes/copernicus.svg", width: 679, height: 160, onDark: true } },
  { short: "ECMWF", name: "Produtor do ERA5", logo: { src: "/landing/instituicoes/ecmwf.svg", width: 140, height: 25, onDark: true } },
];
