import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
// Importar só os pesos usados (o índice do pacote traz as 18 variantes para o bundle).
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
// Títulos em Fraunces (OFL), a voz própria da app (decisão 141).
import { Fraunces_600SemiBold } from "@expo-google-fonts/fraunces/600SemiBold";
import { Fraunces_700Bold } from "@expo-google-fonts/fraunces/700Bold";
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

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Fraunces_600SemiBold,
    Fraunces_700Bold,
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
