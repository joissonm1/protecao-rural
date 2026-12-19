import { useEffect, useState } from "react";
import { Stack, router, type ErrorBoundaryProps } from "expo-router";
import { TriangleAlert } from "@/components/icons";
import { ErrorState } from "@/components/ui";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
// Importar só os pesos usados (o índice do pacote traz todas as variantes para o bundle).
// Decisão 145: títulos e números em Bricolage Grotesque; texto em Atkinson Hyperlegible Next (feita para quem
// lê com dificuldade); números de referência em Atkinson Hyperlegible Mono. Todas OFL, dentro da app.
import { BricolageGrotesque_600SemiBold } from "@expo-google-fonts/bricolage-grotesque/600SemiBold";
import { BricolageGrotesque_700Bold } from "@expo-google-fonts/bricolage-grotesque/700Bold";
import { AtkinsonHyperlegibleNext_400Regular } from "@expo-google-fonts/atkinson-hyperlegible-next/400Regular";
import { AtkinsonHyperlegibleNext_400Regular_Italic } from "@expo-google-fonts/atkinson-hyperlegible-next/400Regular_Italic";
import { AtkinsonHyperlegibleNext_500Medium } from "@expo-google-fonts/atkinson-hyperlegible-next/500Medium";
import { AtkinsonHyperlegibleNext_600SemiBold } from "@expo-google-fonts/atkinson-hyperlegible-next/600SemiBold";
import { AtkinsonHyperlegibleNext_700Bold } from "@expo-google-fonts/atkinson-hyperlegible-next/700Bold";
import { AtkinsonHyperlegibleMono_400Regular } from "@expo-google-fonts/atkinson-hyperlegible-mono/400Regular";
import { loadSession, queryClient } from "@/api";
import { AppChrome } from "@/components/shell/AppChrome";
import { BiometricLock } from "@/components/shell/BiometricLock";
import { BrandIntro } from "@/components/shell/BrandIntro";
import { SessionGate } from "@/components/shell/SessionGate";
import { loadPrefs } from "@/lib/prefs";
import { ensureCrypto } from "@/lib/crypto";
import { colors, stackMotion } from "@/theme";

ensureCrypto();
void SplashScreen.preventAutoHideAsync();

/**
 * Erro inesperado num ecrã (Expo Router): em vez do ecrã vermelho, uma mensagem simples com «Tentar de novo».
 * Os erros da API já são tratados em cada ecrã; isto só apanha falhas de renderização.
 */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaProvider>
      <ErrorState
        icon={TriangleAlert}
        title="Alguma coisa correu mal"
        text="Este ecrã não abriu. Os seus dados estão guardados: tente de novo ou volte ao Início."
        primary={{ label: "Tentar de novo", onPress: () => void retry() }}
        secondary={{ label: "Voltar ao Início", onPress: () => router.replace("/") }}
      />
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    AtkinsonHyperlegibleNext_400Regular,
    AtkinsonHyperlegibleNext_400Regular_Italic,
    AtkinsonHyperlegibleNext_500Medium,
    AtkinsonHyperlegibleNext_600SemiBold,
    AtkinsonHyperlegibleNext_700Bold,
    AtkinsonHyperlegibleMono_400Regular,
  });


  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    Promise.all([loadSession().catch(() => null), loadPrefs()])
      .catch(() => null)
      .finally(() => setSessionReady(true));
  }, []);

  const ready = (loaded || Boolean(error)) && sessionReady;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        <AppChrome>
          <SessionGate>
          {/* Transições (theme/motion.ts): entrar na app e sair dela por fade; demo sobe de baixo; USSD desliza. */}
          <Stack screenOptions={{ ...stackMotion, contentStyle: { backgroundColor: colors.bg } }}>
            <Stack.Screen name="index" options={{ animation: "none" }} />
            <Stack.Screen name="boas-vindas" options={{ animation: "fade", gestureEnabled: false }} />
            <Stack.Screen name="(entrada)" options={{ animation: "fade" }} />
            <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
            <Stack.Screen name="demo" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
            <Stack.Screen name="ussd" />
          </Stack>
          </SessionGate>
        </AppChrome>
        <BiometricLock />
        <BrandIntro />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
