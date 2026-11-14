import { WifiOff } from "lucide-react-native";
import { formatSavedAtFull } from "@/lib/dates";
import { StateView } from "./StateView";

type Props = {
  /** ISO da última cópia guardada (apólice e avisos); null = nada guardado neste telemóvel. */
  savedAt: string | null;
  onRetry: () => void;
  retrying?: boolean;
  /** Fecha o estado e mostra o que há (dados guardados com a faixa "Sem ligação" em cima). */
  onContinue: () => void;
};

/**
 * C-Estados "Sem ligação": textos de C-Estados.dc.html. Sem cópia guardada (ainda não entrou neste
 * telemóvel), não há dados para mostrar: fica "Tentar ligar" e um "Continuar sem Internet" para não
 * prender o agricultor (decisão em docs/decisoes.md).
 */
export function OfflineState({ savedAt, onRetry, retrying, onContinue }: Props) {
  const saved = savedAt ? formatSavedAtFull(savedAt) : null;
  return (
    <StateView
      icon={WifiOff}
      tone="neutral"
      title="Está sem Internet"
      text={
        saved
          ? `Mostramos os dados guardados de ${saved.date} às ${saved.time}. A sua apólice continua activa.`
          : "Precisa de Internet para continuar. Quando a ligação voltar, continuamos onde ficou."
      }
      primary={{ label: "Tentar ligar", loadingLabel: "A tentar ligar…", loading: retrying, onPress: onRetry }}
      secondary={{ label: saved ? "Ver dados guardados" : "Continuar sem Internet", onPress: onContinue }}
    />
  );
}
