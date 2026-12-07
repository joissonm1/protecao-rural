import { createContext, useContext } from "react";

/**
 * Margem de topo que o ecrã ainda tem de deixar (Dynamic Island, notch, barra de estado).
 * O `AppChrome` decide: quando mostra uma faixa no topo (SIMULADO, sem ligação), é a faixa que fica por
 * baixo da ilha e o valor é 0; senão é `insets.top`, e o cabeçalho de cada ecrã estende-se por baixo da
 * ilha com a sua própria cor (branco no `ScreenHeader`, fundo azul-claro no Início e no Entrar).
 */
export const TopInsetContext = createContext(0);
export const useTopInset = () => useContext(TopInsetContext);
