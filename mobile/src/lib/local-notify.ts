import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import type { ClientNotification, NotificationKind } from "@shared/types";
import { tidyPlainText } from "@shared/lib/copy/explanation";
import type { Prefs } from "./prefs";

/**
 * Notificações LOCAIS (decisão 126): a app lê `/notifications` e, quando aparece um aviso novo, mostra-o
 * como notificação do sistema. Não é push: o backend não envia nada ao telemóvel (não guarda tokens nem
 * fala com a Apple/Google). Só funciona com a app aberta ou ao voltar a ela; com a app fechada, o
 * agricultor recebe o SMS (simulado). Push real fica no plano de evolução.
 */

// Com a app aberta também aparece a faixa do sistema (a demonstração vê-a logo). Sem som nem número no ícone.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Que preferência do Perfil liga ou desliga cada tipo de aviso. Os outros tipos aparecem sempre. */
const PREF_OF: Partial<Record<NotificationKind, keyof Prefs>> = {
  MONITORIZACAO: "rainAlerts",
  ALERTA_CHUVA: "rainAlerts",
  DADOS_EM_CONFIRMACAO: "rainAlerts",
  RESULTADO: "paymentAlerts",
  PAGAMENTO: "paymentAlerts",
};

const MAX_SEEN = 300;
const seenKey = (farmerId: string) => `pr.seenNotices.v1:${farmerId}`;

/** Pede autorização uma vez (iOS mostra a pergunta do sistema). Devolve se pode mostrar notificações. */
export async function ensureNotificationPermission(): Promise<boolean> {
  try {
    const now = await Notifications.getPermissionsAsync();
    if (now.granted) return true;
    if (!now.canAskAgain) return false;
    const asked = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: false, allowSound: false } });
    return asked.granted;
  } catch {
    return false;
  }
}

export async function notificationPermission(): Promise<"granted" | "denied" | "undetermined"> {
  try {
    const p = await Notifications.getPermissionsAsync();
    return p.granted ? "granted" : p.canAskAgain ? "undetermined" : "denied";
  } catch {
    return "undetermined";
  }
}

/**
 * Compara a lista com os avisos já vistos neste telemóvel e mostra os novos.
 * Na primeira vez (sem histórico) marca tudo como visto e não mostra nada, para não encher o ecrã.
 * Só avisos por ler, e só os tipos que o agricultor deixou ligados no Perfil.
 */
export async function notifyNewNotices(farmerId: string, list: ClientNotification[], prefs: Prefs): Promise<number> {
  const key = seenKey(farmerId);
  let seen: string[] | null = null;
  try {
    const raw = await AsyncStorage.getItem(key);
    seen = raw ? (JSON.parse(raw) as string[]) : null;
  } catch {
    seen = null;
  }
  const known = new Set(seen ?? []);
  const fresh = seen === null ? [] : list.filter((n) => !known.has(n.id) && !n.read);
  const ids = [...list.map((n) => n.id), ...(seen ?? [])];
  await AsyncStorage.setItem(key, JSON.stringify([...new Set(ids)].slice(0, MAX_SEEN))).catch(() => undefined);

  const wanted = fresh.filter((n) => {
    const pref = PREF_OF[n.kind];
    return pref ? prefs[pref] !== false : true;
  });
  if (!wanted.length || (await notificationPermission()) !== "granted") return 0;

  // Do mais antigo para o mais recente, para o último aviso ficar em cima na lista do sistema.
  for (const n of [...wanted].sort((a, b) => a.at.localeCompare(b.at))) {
    await Notifications.scheduleNotificationAsync({
      content: { title: n.title, body: tidyPlainText(n.text), data: { url: "/avisos", id: n.id } },
      trigger: null,
    }).catch(() => undefined);
  }
  return wanted.length;
}
