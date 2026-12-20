/**
 * Dados FICTÍCIOS do modo cooperativa (decisão 143), só para a demonstração: não há perfil COOPERATIVE na API
 * (hoje só o Gestor usa POST /policies/cooperative-enroll, RN-25). Nomes inventados; nenhum é um agricultor real.
 * Sem valores do produto (limites, prémios, capital): esses vêm sempre da API.
 */
export type CoopStatus = "protected" | "pending" | "paid";
export type CoopMember = { id: string; name: string; village: string; status: CoopStatus; smartphone: boolean };

export const COOP_DEMO = {
  name: "Cooperativa Kissanga (demo)",
  zone: "Cela, Cuanza Sul",
  members: [
    { id: "m1", name: "Rosa Kalunga", village: "Waku Kungo", status: "protected", smartphone: false },
    { id: "m2", name: "Manuel Sapalo", village: "Sanga", status: "protected", smartphone: true },
    { id: "m3", name: "Teresa Ngueve", village: "Kassamba", status: "pending", smartphone: false },
    { id: "m4", name: "Helena Chitula", village: "Waku Kungo", status: "paid", smartphone: false },
    { id: "m5", name: "João Kapinga", village: "Sanga", status: "protected", smartphone: false },
    { id: "m6", name: "Fátima Muhongo", village: "Kassamba", status: "pending", smartphone: true },
    { id: "m7", name: "Pedro Kambundo", village: "Waku Kungo", status: "protected", smartphone: false },
  ] satisfies CoopMember[],
};
