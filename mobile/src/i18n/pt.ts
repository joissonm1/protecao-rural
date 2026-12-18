/**
 * Português de Angola: a língua de referência (decisão 142). Todas as chaves existem aqui; as outras
 * línguas podem ter só parte delas. Grafia da equipa (protecção, actualização) e palavras do agricultor:
 * lavra, prémio, indemnização. Proibidas no cliente: limiar, indicador, sinistro, evento (RN-89).
 */
export const pt = {
  "lang.review": "Tradução por rever",
  "lang.choose": "Língua",

  "common.next": "Seguinte",
  "common.start": "Começar",
  "common.skip": "Saltar",
  "common.seeMore": "Ver mais",
  "common.seeLess": "Ver menos",
  "common.demoData": "Dados de demonstração",
  "common.byNossa": "um produto NOSSA Seguros",

  "welcome.1.title": "A sua lavra protegida",
  "welcome.1.text": "Se a chuva faltar, recebe dinheiro para recomeçar. Sem papéis, sem esperar por ninguém.",
  "welcome.2.title": "Nós medimos a chuva",
  "welcome.2.text": "Vemos a chuva da sua zona todos os dias, por satélite e pelas estações do INAMET.",
  "welcome.3.title": "O dinheiro chega ao telemóvel",
  "welcome.3.text": "Quando a chuva falta, pagamos sozinhos. Avisamos por SMS, mesmo num telemóvel simples.",

  "role.title": "Como vai usar a app?",
  "role.farmer": "Agricultor",
  "role.farmer.text": "Proteger a minha lavra e acompanhar a chuva.",
  "role.coop": "Cooperativa",
  "role.coop.text": "Inscrever os membros e acompanhar a zona.",

  "tabs.home": "Início",
  "tabs.policy": "Apólice",
  "tabs.rain": "Chuva",
  "tabs.notices": "Avisos",
  "tabs.members": "Membros",

  "home.hello": "Olá, {name}",
  "home.helloAnon": "Olá",
  "home.protected": "Protegida",
  "home.protectedTitle": "A sua lavra em {place} está protegida",
  "home.protectedText": "Medimos a chuva até {date}. Se faltar, avisamos e pagamos.",
  "home.seePolicy": "Ver a minha protecção",
  "home.pendingTitle": "Falta pagar para ficar protegida",
  "home.pendingText": "A sua lavra em {place} ainda não está protegida.",
  "home.pendingCta": "Terminar o pagamento",
  "home.emptyTitle": "Proteja a colheita da sua lavra",
  "home.emptyText": "Veja quanto custa e quanto pode receber. Leva dois minutos.",
  "home.rainSoFar": "Chuva até hoje",
  "home.rainLimit": "O limite é {limit} mm",
  "home.actions": "O que quer fazer?",
  "home.act.simulate": "Simular",
  "home.act.farms": "As minhas lavras",
  "home.act.payments": "Pagamentos",
  "home.act.newFarm": "Nova lavra",
  "home.act.help": "Pedir ajuda",

  "coop.badge": "Cooperativa",
  "coop.hello": "Cooperativa {name}",
  "coop.members": "Membros",
  "coop.protected": "protegidos",
  "coop.pending": "por pagar",
  "coop.paid": "receberam",
  "coop.enroll": "Inscrever membro",
  "coop.enrollText": "Cada membro recebe a sua apólice e os seus avisos por SMS.",
  "coop.zoneRain": "Chuva na zona",
  "coop.list": "Os membros",
  "coop.noPhone": "Sem smartphone: recebe por SMS",
  "coop.demoNote": "Modo cooperativa em demonstração: ainda não está ligado ao servidor.",
  "coop.title": "A sua cooperativa",
  "coop.lead": "Ajude os membros que não têm smartphone: inscreva-os aqui e eles recebem tudo por SMS.",
  "coop.status.protected": "Protegido",
  "coop.status.pending": "Falta pagar",
  "coop.status.paid": "Recebeu",
  "coop.enrollSoon": "Na demonstração a inscrição não é gravada. No piloto, cada membro recebe a sua apólice e um SMS.",
  "coop.back": "Voltar à entrada",
} as const;

export type Dict = { [K in keyof typeof pt]: string };
