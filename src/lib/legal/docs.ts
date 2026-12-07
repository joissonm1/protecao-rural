/**
 * Textos legais (decisão 132): uma só fonte para a web (`src/app/(legal)`) e para a app (Perfil → Informação
 * legal), que os mostra sem precisar do site. TS puro: sem React, Next nem DOM.
 * Para mudar um texto, mude-o aqui; as duas plataformas passam a mostrar o mesmo.
 */

/** Data da última revisão dos textos legais (mostrada em cada página). */
export const LEGAL_UPDATED = "21/11/2026";

/** Quem responde pelo protótipo. Não é a NOSSA Seguros: não inventar NIF, morada nem contactos da empresa. */
export const RESPONSIBLE =
  "a equipa participante no Hackathon NOSSA Seguros · ITEL 2026 (3.ª edição), no desafio «Protecção Rural: Seguro Paramétrico Agrícola»";
export const CONTACT = "o canal oficial do Hackathon NOSSA Seguros · ITEL 2026, indicando «Protecção Rural» no assunto";

/** Pedaço de texto: simples, em destaque (`b`) ou ligação (`a`, para outra página legal ou endereço externo). */
export type LegalInline = string | { b: string } | { a: string; href: string };
/** Texto corrido: uma frase simples ou uma sequência de pedaços. */
export type LegalText = string | LegalInline[];
/** Tabela simples; `mono` é a coluna mostrada em letra de código (nomes técnicos), se houver. */
export type LegalTable = { caption: string; head: string[]; rows: string[][]; mono?: number };
export type LegalBlock = { p: LegalText } | { ul: LegalText[] } | { table: LegalTable };

export type LegalDocData = {
  title: string;
  description: string;
  intro: LegalBlock[];
  sections: { id: string; title: string; blocks: LegalBlock[] }[];
};

/** Texto sem marcação (para leitores de ecrã, pesquisa e testes). */
export function legalPlain(t: LegalText): string {
  return typeof t === "string" ? t : t.map((x) => (typeof x === "string" ? x : "b" in x ? x.b : x.a)).join("");
}

export const privacidade: LegalDocData = {
  title: "Política de Privacidade",
  description: "Que dados pessoais o protótipo Protecção Rural recolhe, para quê, durante quanto tempo e como exercer os seus direitos.",
  intro: [
    {
      p: "Esta política explica que dados pessoais o Protecção Rural trata, para quê e que direitos tem. Segue a Lei n.º 22/11, de 17 de Junho, da Protecção de Dados Pessoais da República de Angola. A autoridade de controlo é a Agência de Protecção de Dados (APD).",
    },
    {
      p: "Resumo: pedimos só o necessário para o seguro, não vendemos dados, não usamos publicidade nem ferramentas de rastreio.",
    },
  ],
  sections: [
    {
      id: "responsavel",
      title: "Quem é o responsável",
      blocks: [
        {
          p: `O responsável por este protótipo é ${RESPONSIBLE}. Não é a NOSSA Seguros. Para qualquer pedido sobre os seus dados, contacte através de ${CONTACT}.`,
        },
      ],
    },
    {
      id: "dados",
      title: "Que dados recolhemos (só os necessários)",
      blocks: [
        { p: "Agricultor (app, web e USSD):" },
        {
          ul: [
            "Nome, número de telefone e número do documento de identificação (para criar a conta e emitir a apólice).",
            "Localização, área e cultura da lavra (para saber se a zona está coberta e medir a chuva no sítio certo).",
            "Capital escolhido, apólices, pagamentos e reclamações (para gerir o seguro).",
          ],
        },
        {
          p: "Equipa da seguradora (portal): email profissional, perfil (gestor ou operador) e registo das decisões tomadas.",
        },
        {
          p: "Não pedimos dados sensíveis (saúde, religião, etnia, opiniões políticas), não pedimos fotografias e não recolhemos a localização do telemóvel em segundo plano.",
        },
      ],
    },
    {
      id: "finalidades",
      title: "Para que usamos os dados e com que fundamento",
      blocks: [
        {
          ul: [
            "Simular, aderir, emitir a apólice e pagar a indemnização: execução do contrato de seguro que pede.",
            "Enviar SMS e avisos sobre a apólice e os pagamentos: execução do contrato.",
            "Registo de auditoria das decisões: obrigação legal e defesa de direitos.",
            "Criar a conta: o seu consentimento, que pode retirar a qualquer momento.",
          ],
        },
      ],
    },
    {
      id: "prototipo",
      title: "O que acontece nesta demonstração",
      blocks: [
        {
          p: "Nesta versão de demonstração não há servidor com os seus dados: o que escrever fica na memória do navegador (ou da app) e a sessão apaga-se quando fecha o separador. Use apenas dados fictícios.",
        },
        {
          p: [
            "O mapa da lavra usa imagens do OpenStreetMap. Para as mostrar, o navegador pede-as aos servidores do OpenStreetMap, que vêem o endereço IP, como em qualquer site. Consulte a ",
            {
              a: "política de privacidade da OpenStreetMap Foundation",
              href: "https://osmfoundation.org/wiki/Privacy_Policy",
            },
            ".",
          ],
        },
      ],
    },
    {
      id: "partilha",
      title: "Com quem partilhamos",
      blocks: [
        { p: "Num serviço real, os dados só seriam partilhados com quem é preciso para o seguro funcionar:" },
        {
          ul: [
            "A seguradora que assume o risco.",
            "O patrocinador, só com números agregados (quantos agricultores e quanto foi pago), nunca com o seu nome.",
            "A operadora de carteira móvel ou o banco, só para fazer o pagamento.",
          ],
        },
        { p: "Não vendemos dados e não os usamos para publicidade." },
      ],
    },
    {
      id: "prazo",
      title: "Durante quanto tempo guardamos",
      blocks: [
        {
          p: "Nesta demonstração, até fechar o separador. Num serviço real, durante a apólice e depois apenas pelo prazo que a lei dos seguros exige para registos e auditoria. A seguir, os dados são apagados ou tornados anónimos.",
        },
      ],
    },
    {
      id: "direitos",
      title: "Os seus direitos",
      blocks: [
        { p: "Pode pedir, sem custos:" },
        {
          ul: [
            "Acesso aos seus dados e cópia.",
            "Correcção de dados errados.",
            "Eliminação da conta e dos dados que não tenhamos de guardar por lei.",
            "Oposição ou limitação de um tratamento.",
            "Retirar o consentimento, sem afectar o que já foi feito antes.",
          ],
        },
        {
          p: `Faça o pedido através de ${CONTACT}. Se não ficar satisfeito, pode apresentar queixa à Agência de Protecção de Dados (APD).`,
        },
      ],
    },
    {
      id: "seguranca",
      title: "Segurança",
      blocks: [
        {
          p: "Ligações cifradas (HTTPS), palavras-passe guardadas com função de hash própria (argon2), acesso por perfil (agricultor, gestor e operador) e registo de auditoria que não pode ser alterado sem se notar. Nenhuma credencial está no código-fonte.",
        },
      ],
    },
    {
      id: "menores",
      title: "Menores",
      blocks: [{ p: "O serviço destina-se a maiores de 18 anos. Não recolhemos dados de menores de forma consciente." }],
    },
    {
      id: "cookies",
      title: "Cookies e armazenamento",
      blocks: [
        {
          p: [
            "Usamos só armazenamento estritamente necessário (sessão e preferências). Não há cookies de publicidade nem de análise. Detalhe em ",
            { a: "Cookies", href: "/cookies" },
            ".",
          ],
        },
      ],
    },
    {
      id: "alteracoes",
      title: "Alterações a esta política",
      blocks: [
        {
          p: "Se a política mudar, actualizamos a data no topo desta página. Mudanças importantes são avisadas no site e na app.",
        },
      ],
    },
  ],
};

export const termos: LegalDocData = {
  title: "Termos e condições",
  description: "Condições de utilização do protótipo Protecção Rural e regras gerais do seguro paramétrico demonstrado.",
  intro: [
    {
      p: "Ao usar este site, a app ou o simulador USSD aceita estes termos. Se não concordar, não use o serviço. Os termos de uma apólice real seriam os que aceitar no momento da adesão, com a versão do texto registada.",
    },
  ],
  sections: [
    {
      id: "natureza",
      title: "O que é este serviço",
      blocks: [
        {
          p: `O Protecção Rural é um protótipo criado por ${RESPONSIBLE}. Serve para demonstrar um seguro agrícola paramétrico: o pagamento depende da chuva medida na zona da lavra, e não de uma vistoria.`,
        },
        {
          p: [
            { b: "Não é uma oferta de seguro." },
            " Não é um site da NOSSA Seguros, não emite apólices válidas, não cobra prémios e não paga indemnizações reais. Os valores, séries de chuva e apólices mostrados são de demonstração.",
          ],
        },
      ],
    },
    {
      id: "como-funciona",
      title: "Como funcionaria o seguro",
      blocks: [
        {
          ul: [
            "Cada apólice cobre uma cultura, uma região e uma campanha agrícola.",
            "A adesão só é possível na janela de subscrição, que fecha antes de começar a medir a chuva, para ser justo com todos.",
            "A chuva é medida pela fonte combinada (estação do INAMET ou satélite corrigido) e confirmada por uma fonte independente. Se as fontes não concordarem ou faltarem dados, o caso é analisado por uma pessoa.",
            "O valor a receber sai de uma tabela conhecida antes de aderir, conforme a chuva medida. Valores em kwanzas inteiros.",
            "Se já for certo, a meio da época, que vai receber, pode ser pago um adiantamento; o restante é pago no fim, até 10 dias depois do fim da janela.",
          ],
        },
      ],
    },
    {
      id: "risco-de-base",
      title: "Limitação importante: risco de base",
      blocks: [
        {
          p: "O seguro olha para a chuva da zona, não para a sua lavra. Pode chover de forma diferente na sua lavra e o relevo também conta. Por isso pode perder a colheita e não receber, ou receber sem ter perdido. Se perder a colheita e não receber, pode reclamar e o caso é analisado.",
        },
      ],
    },
    {
      id: "exclusoes",
      title: "O que não está coberto (produto piloto)",
      blocks: [
        {
          p: "Pragas, doenças, cheias, roubo, gado, lavras fora da região coberta e adesões fora da janela de subscrição.",
        },
      ],
    },
    {
      id: "uso",
      title: "Uso aceitável",
      blocks: [
        {
          ul: [
            "Use apenas dados fictícios nesta demonstração.",
            "Não tente aceder a contas ou dados de outras pessoas nem contornar a segurança.",
            "Não use o serviço para fins ilegais ou para enganar terceiros.",
          ],
        },
      ],
    },
    {
      id: "propriedade",
      title: "Marcas, imagens e conteúdos",
      blocks: [
        {
          p: "O nome e o símbolo da NOSSA Seguros pertencem à NOSSA Seguros e aparecem apenas porque o hackathon é organizado por ela. Os nomes do INAMET, GGPEN, ITEL e das fontes de dados identificam a origem dos dados e não implicam parceria comercial.",
        },
        {
          p: "As fotografias de agricultores são imagens ilustrativas criadas para o protótipo e não retratam pessoas reais. Os mapas são © colaboradores do OpenStreetMap (licença ODbL). Os dados de chuva CHIRPS são da UCSB Climate Hazards Center e os do ERA5-Land do Copernicus Climate Change Service, com as respectivas licenças. Os dados do INAMET são cedidos só para este desafio.",
        },
      ],
    },
    {
      id: "responsabilidade",
      title: "Responsabilidade",
      blocks: [
        {
          p: "Por ser um protótipo, o serviço é fornecido tal como está, sem garantia de disponibilidade. Nenhuma decisão financeira deve ser tomada com base nos valores aqui mostrados.",
        },
      ],
    },
    {
      id: "dados",
      title: "Dados pessoais",
      blocks: [{ p: ["O tratamento de dados segue a ", { a: "Política de Privacidade", href: "/privacidade" }, "."] }],
    },
    {
      id: "lei",
      title: "Lei aplicável e contacto",
      blocks: [{ p: `Aplica-se a lei da República de Angola. Dúvidas ou pedidos: através de ${CONTACT}.` }],
    },
  ],
};

export const reembolso: LegalDocData = {
  title: "Política de reembolso",
  description: "Quando o prémio do seguro paramétrico seria devolvido e quando não, segundo as regras do produto piloto.",
  intro: [
    {
      p: "Nesta demonstração não há pagamentos reais: nada é cobrado, por isso não há nada a reembolsar. Abaixo estão as regras que o produto piloto seguiria num serviço real.",
    },
  ],
  sections: [
    {
      id: "falhado",
      title: "Pagamento do prémio que falhou",
      blocks: [
        {
          p: "Se o pagamento da sua parte do prémio falhar, nada é descontado e a apólice não é emitida. Pode tentar de novo.",
        },
      ],
    },
    {
      id: "duplicado",
      title: "Pagamento em duplicado",
      blocks: [
        {
          p: "Só pode haver uma apólice por lavra, produto e campanha. Se, por erro, for cobrado duas vezes, o valor a mais é devolvido por inteiro para o mesmo meio de pagamento.",
        },
      ],
    },
    {
      id: "antes",
      title: "Desistir antes de a cobertura começar",
      blocks: [
        {
          p: "Enquanto a cobertura não começa (no piloto, antes de 1 de Dezembro), pode pedir a anulação da apólice e a devolução da parte do prémio que pagou. A parte paga pelo patrocinador volta ao patrocinador.",
        },
      ],
    },
    {
      id: "depois",
      title: "Depois de a cobertura começar",
      blocks: [
        {
          p: "Depois do início da cobertura não há anulação com devolução do prémio. Isto evita que alguém desista só porque já viu que vai chover bem, o que encareceria o seguro para todos.",
        },
      ],
    },
    {
      id: "sem-pagamento",
      title: "Se a chuva não activar o pagamento",
      blocks: [
        {
          p: "O prémio paga a protecção durante a época, por isso não é devolvido quando a chuva fica do lado em que não há pagamento. Se achar que perdeu a colheita e o seguro devia ter pago, pode reclamar e o caso é analisado por uma pessoa.",
        },
      ],
    },
    {
      id: "pedido",
      title: "Como pedir",
      blocks: [{ p: `Através de ${CONTACT}, com o número da apólice. A resposta é dada por escrito.` }],
    },
  ],
};

export const cookies: LegalDocData = {
  title: "Cookies e armazenamento",
  description: "O site usa só armazenamento estritamente necessário. Sem cookies de publicidade nem de análise.",
  intro: [
    {
      p: "Usamos apenas o armazenamento estritamente necessário para o site funcionar. Não usamos cookies de publicidade, de análise (estatísticas) nem de redes sociais, e não há scripts de rastreio de terceiros.",
    },
  ],
  sections: [
    {
      id: "lista",
      title: "O que guardamos no seu navegador",
      blocks: [
        {
          table: {
            caption: "Cookies e armazenamento usados",
            head: ["Nome", "Tipo", "Para quê", "Duração"],
            rows: [
              [
                "pr_role",
                "Cookie",
                "Perfil da sessão (agricultor, gestor ou operador) para mostrar só as páginas certas.",
                "30 minutos sem actividade, ou até sair",
              ],
              [
                "pr-session",
                "Armazenamento de sessão",
                "Sessão iniciada (código de acesso temporário).",
                "Até fechar o separador",
              ],
              [
                "pr-verify-receipt",
                "Armazenamento de sessão",
                "Leva o recibo de um pagamento até à página Verificar um recibo. Apagado logo que a página o lê.",
                "Segundos (até abrir a página)",
              ],
              [
                "pr-read-notices",
                "Armazenamento local",
                "Avisos que já leu, para não voltarem a aparecer como novos. Só os números dos avisos.",
                "Até limpar os dados do site",
              ],
              [
                "pr-cookie-notice",
                "Armazenamento local",
                "Lembra que já leu o aviso de cookies.",
                "Até limpar os dados do site",
              ],
              [
                "pr_sidebar_collapsed",
                "Armazenamento local",
                "Preferência do menu lateral do portal.",
                "Até limpar os dados do site",
              ],
            ],
            mono: 0,
          },
        },
      ],
    },
    {
      id: "terceiros",
      title: "Serviços de terceiros",
      blocks: [
        {
          p: "O mapa da lavra carrega imagens do OpenStreetMap. Esse pedido não grava cookies nossos, mas o servidor do OpenStreetMap vê o endereço IP, como em qualquer pedido na Internet.",
        },
      ],
    },
    {
      id: "controlo",
      title: "Como controlar",
      blocks: [
        {
          p: "Pode apagar estes dados nas definições do navegador. Se apagar o cookie de sessão, tem de entrar de novo. O site continua a funcionar sem o aviso de cookies guardado: só volta a mostrá-lo.",
        },
      ],
    },
  ],
};

export const acessibilidade: LegalDocData = {
  title: "Acessibilidade",
  description: "Compromisso de acessibilidade do Protecção Rural (WCAG 2.1 nível AA), limitações conhecidas e contacto.",
  intro: [
    {
      p: "Queremos que qualquer pessoa consiga usar o Protecção Rural, também com leitor de ecrã, só com o teclado, num telemóvel simples ou com pouca visão. O objectivo é o nível AA das WCAG 2.1.",
    },
  ],
  sections: [
    {
      id: "feito",
      title: "O que já fazemos",
      blocks: [
        {
          ul: [
            "Contraste de texto de pelo menos 4,5:1 e de elementos gráficos de pelo menos 3:1.",
            "Navegação completa com o teclado, foco sempre visível e ligação «Saltar para o conteúdo».",
            "Botões, ligações e etiquetas de formulário reais; erros com ícone e uma frase que diz como corrigir.",
            "Estados com ícone e palavra, nunca só com cor.",
            "Áreas de toque de pelo menos 48 px no telemóvel.",
            "Imagens com texto alternativo; gráficos com descrição em texto.",
            "Animações curtas, que se desligam se o sistema pedir menos movimento.",
            "Funciona de 320 px de largura até ao computador, sem deslocação horizontal.",
            "Para quem não tem smartphone: menu USSD e avisos por SMS.",
          ],
        },
      ],
    },
    {
      id: "limites",
      title: "Limitações conhecidas",
      blocks: [
        {
          ul: [
            "O mapa da lavra é difícil de usar com leitor de ecrã; como alternativa, as coordenadas e o município aparecem em texto.",
            "Alguns gráficos do portal da seguradora têm a tabela de dados só no detalhe.",
          ],
        },
      ],
    },
    {
      id: "contacto",
      title: "Encontrou uma barreira?",
      blocks: [{ p: `Diga-nos através de ${CONTACT}, com a página e o que aconteceu.` }],
    },
  ],
};

export const LEGAL_DOCS = { privacidade, termos, reembolso, cookies, acessibilidade } as const;
export type LegalSlug = keyof typeof LEGAL_DOCS;
