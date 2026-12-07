import { Linking } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { SITE_URL } from "@/api/config";
import { colors } from "@/theme";

/**
 * Abre uma página do site (privacidade, termos…) dentro da app: navegador do sistema por cima, com «OK»
 * para voltar. O texto legal é um só, o da web. Se falhar (sem ligação ao site), tenta o navegador normal.
 */
export function openSitePage(path: string) {
  const url = `${SITE_URL}${path}`;
  void WebBrowser.openBrowserAsync(url, {
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
    controlsColor: colors.primary,
  }).catch(() => Linking.openURL(url));
}
