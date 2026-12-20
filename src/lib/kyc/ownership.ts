/**
 * C2 · Propriedade da lavra (KYC simulado, decisão 202), partilhado pela web e pela app.
 *
 * Objectivo: ninguém regista a terra de outra pessoa. O agricultor diz que relação tem com a terra, indica o documento
 * e o titular, e declara que é verdade. A fotografia do documento é SIMULADA: fica no aparelho, não é enviada.
 *
 * Quem bloqueia a fraude é a API (o front não vê as lavras dos outros): o mesmo documento da terra noutra conta
 * (409 DOCUMENTO_DA_TERRA_EM_USO) ou uma lavra de outra pessoa no mesmo sítio (409 LAVRA_DE_OUTRO_TITULAR).
 * O estado que o ecrã mostra antes de guardar é só uma previsão do que a API vai decidir.
 */

export type LandRelation = "DONO" | "ARRENDATARIO" | "AUTORIZADO";
export type LandDocType =
  | "TITULO_CONCESSAO"
  | "DECLARACAO_ADMINISTRACAO"
  | "DECLARACAO_AUTORIDADE_TRADICIONAL"
  | "CONTRATO_ARRENDAMENTO";
export type KycStatus = "VERIFICADA" | "EM_ANALISE" | "RECUSADA";

export interface Ownership {
  relation: LandRelation;
  docType: LandDocType;
  docNumber: string;
  holderName: string;
  /** BI do titular, quando a terra não é de quem regista. */
  holderDocument?: string;
  declaration: boolean;
  photoAttached: boolean;
}

export const RELATIONS: { value: LandRelation; label: string; hint: string }[] = [
  { value: "DONO", label: "A terra é minha", hint: "Tem um documento em seu nome." },
  { value: "ARRENDATARIO", label: "Arrendo a terra", hint: "Tem um contrato com o dono." },
  { value: "AUTORIZADO", label: "Trabalho com autorização do dono", hint: "Por exemplo, terra da família." },
];

export const DOC_TYPES: { value: LandDocType; label: string }[] = [
  { value: "TITULO_CONCESSAO", label: "Título de concessão" },
  { value: "DECLARACAO_ADMINISTRACAO", label: "Declaração da administração municipal" },
  { value: "DECLARACAO_AUTORIDADE_TRADICIONAL", label: "Declaração do soba ou da autoridade tradicional" },
  { value: "CONTRATO_ARRENDAMENTO", label: "Contrato de arrendamento" },
];

export const emptyOwnership = (holderName = ""): Ownership => ({
  relation: "DONO",
  docType: "TITULO_CONCESSAO",
  docNumber: "",
  holderName,
  holderDocument: "",
  declaration: false,
  photoAttached: false,
});

/** Sem acentos, minúsculas e espaços simples: «Dona Esperança» = «dona esperanca». */
export const normName = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

/** BI angolano: 9 algarismos, 2 letras e 3 algarismos (ex.: 006123456LA041). */
export const BI_RE = /^\d{9}[A-Z]{2}\d{3}$/;

export type OwnershipErrors = Partial<Record<"docNumber" | "holderName" | "holderDocument" | "declaration" | "photo", string>>;

export function validateOwnership(o: Ownership): OwnershipErrors {
  const e: OwnershipErrors = {};
  const n = o.docNumber.trim();
  if (n.length < 4 || n.length > 40) e.docNumber = "Escreva o número do documento da terra (4 a 40 caracteres).";
  if (o.holderName.trim().length < 3) e.holderName = "Escreva o nome que está no documento.";
  if (o.relation !== "DONO" && !BI_RE.test((o.holderDocument ?? "").trim().toUpperCase()))
    e.holderDocument = "Escreva o BI do dono da terra (ex.: 006123456LA041).";
  if (!o.photoAttached) e.photo = "Tire ou escolha uma fotografia do documento.";
  if (!o.declaration) e.declaration = "Confirme que a informação é verdadeira.";
  return e;
}

/**
 * O que a verificação simulada vai dizer, para o agricultor saber antes de guardar. Dono com o documento no
 * nome da conta: verificada. Nome diferente, arrendatário ou autorizado: fica em análise (a NOSSA confirma).
 */
export function expectedKyc(o: Ownership, accountName: string): { status: KycStatus; reason: string } {
  if (o.relation !== "DONO")
    return { status: "EM_ANALISE", reason: "A terra é de outra pessoa: a NOSSA confirma a autorização do dono antes de emitir a apólice." };
  if (normName(o.holderName) !== normName(accountName))
    return { status: "EM_ANALISE", reason: "O nome no documento é diferente do nome da conta: a NOSSA confirma antes de emitir a apólice." };
  return { status: "VERIFICADA", reason: "O documento está no seu nome." };
}

export const KYC_LABEL: Record<KycStatus, string> = {
  VERIFICADA: "Propriedade verificada",
  EM_ANALISE: "Propriedade em análise",
  RECUSADA: "Propriedade recusada",
};

/** Erros da API que dizem que a terra já é de outra pessoa (o ecrã mostra a mensagem da API). */
export const OWNERSHIP_CONFLICT_CODES = ["DOCUMENTO_DA_TERRA_EM_USO", "LAVRA_DE_OUTRO_TITULAR"];

/** O corpo que segue para `POST /farms` (a API ignora-o enquanto não o conhecer). */
export function ownershipBody(o: Ownership) {
  return {
    relation: o.relation,
    docType: o.docType,
    docNumber: o.docNumber.trim().toUpperCase(),
    holderName: o.holderName.trim(),
    ...(o.relation !== "DONO" ? { holderDocument: (o.holderDocument ?? "").trim().toUpperCase() } : {}),
    declaration: o.declaration,
    photoAttached: o.photoAttached,
  };
}
