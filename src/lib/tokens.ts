/**
 * Espelho em JS dos tokens de src/app/globals.css, para bibliotecas que pedem cores
 * como atributos SVG (Recharts). Mudar sempre nos dois sítios.
 */
export const chartColors = {
  rain: "#2B7BD8",
  normal: "#8A97A8",
  grid: "#EDF1F5",
  axis: "#7A8594",
  tick: "#5B6676",
  trigger: "#B54708", // limiar de activação (warning)
  exit: "#B42318", // limiar de saída (error)
} as const;
