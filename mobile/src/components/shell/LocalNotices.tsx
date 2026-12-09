import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { router } from "expo-router";
import * as Notifications from "expo-notifications";
import { useNotifications, useSession } from "@/api";
import { ensureNotificationPermission, notifyNewNotices } from "@/lib/local-notify";
import { usePrefs } from "@/lib/prefs";

/**
 * Notificações locais (decisão 126). Montado nos separadores (há sempre sessão):
 * - pede autorização uma vez, depois de entrar;
 * - volta a ler os avisos ao regressar à app (a lista também se actualiza a cada 30 s com a app aberta);
 * - cada aviso novo vira uma notificação do sistema; tocar nela abre os Avisos.
 */
export function LocalNotices() {
  const session = useSession();
  const notes = useNotifications();
  const prefs = usePrefs();
  const farmerId = session?.farmer.id;
  const { refetch } = notes;
  const asked = useRef(false);

  useEffect(() => {
    if (!farmerId || asked.current) return;
    asked.current = true;
    void ensureNotificationPermission();
  }, [farmerId]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (st) => {
      if (st === "active") void refetch();
    });
    return () => sub.remove();
  }, [refetch]);

  useEffect(() => {
    if (farmerId && notes.data && !notes.isPlaceholderData) void notifyNewNotices(farmerId, notes.data, prefs);
  }, [farmerId, notes.data, notes.isPlaceholderData, prefs]);

  // Tocar na notificação (com a app aberta ou a voltar do fundo) abre os Avisos.
  const last = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (last?.notification.request.content.data?.url === "/avisos") router.navigate("/avisos");
  }, [last]);

  return null;
}
