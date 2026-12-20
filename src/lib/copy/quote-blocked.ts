/**
 * C3 · Produto que não se vende na estação da lavra (R18 do backend: acima da taxa máxima não há seguro,
 * a taxa nunca é cortada). Decisão 196: a recusa da cotação (TAXA_ACIMA_DO_MAXIMO) já não deixa o ecrã vazio.
 * Decisão 198: a API diz antes, em `/products/active?farm_id=`, com `sellable` e `notSellableReason`; quando a razão
 * vem, é ela que se mostra. A mensagem do erro 422 é para o Gestor e nunca chega ao agricultor. Partilhado pela web e pela app.
 */
export const QUOTE_BLOCKED_CODE = "TAXA_ACIMA_DO_MAXIMO";

export const NOT_SOLD_HERE = "Não se vende aqui";

export function quoteBlockedText(opts: {
  crop: string;
  station?: string | null;
  /** Há outra época desta cultura que se vende nesta lavra. */
  hasOtherSeason: boolean;
  /** Razão em linguagem simples vinda da API (`notSellableReason`). */
  reason?: string | null;
}) {
  const where = opts.station ? `na estação ${opts.station}` : "nesta zona";
  return {
    title: opts.reason ? null : `Ainda não há seguro de ${opts.crop} nesta zona`,
    body:
      opts.reason ??
      `A chuva ${where} muda muito de ano para ano. Para esta cultura, o seguro ficaria caro demais, por isso ainda não se vende aqui.`,
    next: opts.hasOtherSeason
      ? "Experimente a outra época, em cima, ou mude a cultura da lavra."
      : "Pode mudar a cultura da lavra ou marcar uma lavra noutra zona com seguro.",
    action: "Mudar a lavra",
  };
}
