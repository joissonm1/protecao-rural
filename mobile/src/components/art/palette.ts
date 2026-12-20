import { colors } from "@/theme";

/**
 * Paleta das ilustrações e dos ícones próprios (decisão 130). Parte das cores da marca (tokens) e junta os
 * tons que uma cena do campo angolano pede: céu, savana, terra, sol, pele e o pano da agricultora.
 * Excepção à regra "a app não define hex próprios": estas cores só servem para desenhos, nunca para texto,
 * fundos de ecrã ou estados. Cores chapadas, sem gradientes (D-030); o volume faz-se com um segundo tom.
 */
export const art = {
  navy: colors.primary,
  navyDeep: colors.primaryDeep,
  navySoft: "#2F5A8F",
  tint: colors.primaryTint,
  white: "#FFFFFF",
  shade: "rgba(0,24,58,0.12)",

  sky: "#D6E8FA",
  skyPale: colors.infoBg,
  cloud: "#FFFFFF",
  cloudShade: "#E3EDF8",
  rain: colors.chartRain,
  rainSoft: "#8DBDF0",

  leaf: colors.secondary,
  leafMid: "#3E8A4C",
  leafLight: "#7BC27E",
  leafPale: colors.successBg,
  accent: colors.accent,
  hill: "#B9D79C",
  hillFar: "#D3E6B8",

  sand: "#F1DDB2",
  sandDeep: "#E3C48C",
  soil: "#B97C4A",
  soilDeep: "#8C5530",

  sun: "#F5A524",
  sunPale: "#FCD98E",
  grain: "#D39A3A",
  grainDeep: "#A8711F",

  cloth: "#D45A26",
  clothDeep: "#A9401A",
  shirt: "#F7F0E3",
  shirtShade: "#E6DAC4",
  skin: "#7A4A2E",
  skinShade: "#5C341E",
} as const;
