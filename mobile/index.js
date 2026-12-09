// Entrada da app. A escala de letra do iPad (decisão 135) tem de estar instalada antes de qualquer ecrã
// chamar StyleSheet.create, por isso vem antes do expo-router.
import { installTabletTextScale } from "./src/theme/tablet";

installTabletTextScale();

// require (e não import) para correr depois da linha acima: os imports sobem para o topo do ficheiro.
require("expo-router/entry");
