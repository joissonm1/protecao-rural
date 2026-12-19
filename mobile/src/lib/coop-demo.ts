/**
 * Dados FICTÍCIOS do modo cooperativa (decisão 143), só para a demonstração: não há perfil COOPERATIVE na API
 * (hoje só o Gestor usa POST /policies/cooperative-enroll, RN-25). Nomes inventados; nenhum é um agricultor real.
 * Sem valores do produto (limites, prémios, capital): esses vêm sempre da API.
 */
export type CoopStatus = "protected" | "pending" | "paid";
export type CoopMember = { id: string; name: string; village: string; status: CoopStatus; smartphone: boolean };

export const COOP_DEMO = {
  name: "Cooperativa Ondjila (demo)",
  zone: "Ombadja, Cunene",
  members: [
    { id: "m1", name: "Ndapewa Shikongo", village: "Xangongo", status: "protected", smartphone: false },
    { id: "m2", name: "Tuyeni Haufiku", village: "Mucope", status: "protected", smartphone: true },
    { id: "m3", name: "Penda Nangolo", village: "Naulila", status: "pending", smartphone: false },
    { id: "m4", name: "Helena Kaulinge", village: "Xangongo", status: "paid", smartphone: false },
    { id: "m5", name: "João Tchipa", village: "Humbe", status: "protected", smartphone: false },
    { id: "m6", name: "Fátima Nghifikwa", village: "Mucope", status: "pending", smartphone: true },
    { id: "m7", name: "Pedro Hamukwaya", village: "Naulila", status: "protected", smartphone: false },
  ] satisfies CoopMember[],
};
