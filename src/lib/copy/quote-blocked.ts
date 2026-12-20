/**
 * C3 · Cotação recusada por TAXA_ACIMA_DO_MAXIMO (R18 do backend: acima da taxa máxima o produto não se vende,
 * a taxa nunca é cortada). A mensagem da API é para o Gestor; o agricultor vê esta, em linguagem simples (decisão 196).
 * Partilhado pela web e pela app.
 */
export const QUOTE_BLOCKED_CODE = "TAXA_ACIMA_DO_MAXIMO";

export function quoteBlockedText(opts: { crop: string; station?: string | null; hasOtherSeason: boolean }) {
  const where = opts.station ? `na estação ${opts.station}` : "nesta zona";
  return {
    title: `Ainda não há seguro de ${opts.crop} nesta zona`,
    body: `A chuva ${where} muda muito de ano para ano. Para esta cultura, o seguro ficaria caro demais, por isso ainda não se vende aqui.`,
    next: opts.hasOtherSeason
      ? "Experimente a outra época, em cima, ou mude a cultura da lavra."
      : "Pode mudar a cultura da lavra ou marcar uma lavra noutra zona com seguro.",
    action: "Mudar a lavra",
  };
}
