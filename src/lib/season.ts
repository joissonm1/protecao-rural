/**
 * Campanha agrícola corrente ("2026/27") a partir de uma data. A campanha começa com a subscrição
 * (Setembro) e acaba depois da janela (Abril); entre Maio e Agosto mostra a próxima.
 * É calendário, não um valor do produto: limiares e janelas continuam a vir da API.
 */
export function currentSeason(now: Date = new Date()): string {
  const y = now.getUTCFullYear();
  const start = now.getUTCMonth() + 1 >= 5 ? y : y - 1;
  return `${start}/${String((start + 1) % 100).padStart(2, "0")}`;
}

/** Ano em que a campanha começa ("2026/27" → 2026). */
export const seasonStartYear = (season: string) => Number(season.slice(0, 4));
