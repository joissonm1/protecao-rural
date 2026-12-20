import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { logout, useSession } from "@/api";
import { ShieldCheck } from "@/components/icons";
import { Button } from "@/components/ui";
import { authenticate, biometricKind, type BiometricKind } from "@/lib/biometric";
import { usePrefs } from "@/lib/prefs";
import { colors, fonts, contentColumn } from "@/theme";

/** Fora da app mais do que isto: ao voltar, pede outra vez o rosto ou o dedo. */
const LOCK_AFTER_MS = 60_000;

/**
 * Cadeado da app (decisão 131). Com o Face ID ligado no Perfil, tapa a app ao abrir e ao voltar depois de
 * 1 minuto fora, e pede o rosto (ou o dedo) logo que aparece. "Entrar com código por SMS" sai da conta e
 * volta ao Entrar, para quem não consegue usar o Face ID. Montado por cima de tudo, na raiz.
 */
export function BiometricLock() {
  const session = useSession();
  const prefs = usePrefs();
  const qc = useQueryClient();
  const insets = useSafeAreaInsets();
  const enabled = Boolean(session) && prefs.biometricLock && Platform.OS !== "web";
  const [locked, setLocked] = useState(enabled);
  const [kind, setKind] = useState<BiometricKind>("Face ID");
  const [failed, setFailed] = useState(false);
  const leftAt = useRef<number | null>(null);
  const asking = useRef(false);

  useEffect(() => {
    void biometricKind().then(setKind);
  }, []);

  // Desligado ou sem sessão: nunca tranca. Ajusta o estado durante o render (sem efeito em cascata).
  const [wasEnabled, setWasEnabled] = useState(enabled);
  if (wasEnabled !== enabled) {
    setWasEnabled(enabled);
    if (!enabled) setLocked(false);
  }

  const unlock = useCallback(async () => {
    if (asking.current) return;
    asking.current = true;
    const ok = await authenticate("Desbloquear a Protecção Rural");
    asking.current = false;
    setFailed(!ok);
    if (ok) setLocked(false);
  }, []);

  // Ao abrir a app já trancada, pergunta logo (fora do render do efeito, para não encadear estados).
  const lockedAtStart = useRef(locked);
  useEffect(() => {
    if (!lockedAtStart.current) return;
    const t = setTimeout(() => void unlock(), 0);
    return () => clearTimeout(t);
  }, [unlock]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (st) => {
      // "inactive" também acontece com a própria pergunta do Face ID; só conta ir mesmo para o fundo.
      if (st === "background") leftAt.current = Date.now();
      if (st === "active") {
        if (enabled && leftAt.current !== null && Date.now() - leftAt.current > LOCK_AFTER_MS) {
          setLocked(true);
          // Pergunta logo que o cadeado aparece.
          void unlock();
        }
        leftAt.current = null;
      }
    });
    return () => sub.remove();
  }, [enabled, unlock]);



  if (!locked || !enabled) return null;

  const first = session?.farmer.name.split(" ")[0];

  return (
    <View style={[StyleSheet.absoluteFill, styles.root, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <View style={[styles.body, contentColumn]}>
        <View style={styles.disc}>
          <ShieldCheck size={44} color={colors.accent} strokeWidth={1.75} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {first ? `Olá, ${first}` : "Olá"}
        </Text>
        <Text style={styles.text}>
          {failed ? `Não reconhecemos. Tente outra vez com o ${kind}.` : `Para ver a sua protecção, desbloqueie com o ${kind}.`}
        </Text>
      </View>
      <View style={[styles.actions, contentColumn]}>
        <Button label={`Desbloquear com o ${kind}`} onPress={() => void unlock()} />
        <Button
          variant="tertiary"
          label="Entrar com código por SMS"
          onPress={async () => {
            await logout(qc);
            setLocked(false);
            router.replace({ pathname: "/entrar", params: { fim: "1" } });
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  disc: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.primaryDeep, alignItems: "center", justifyContent: "center" },
  root: { backgroundColor: colors.surface, zIndex: 90, justifyContent: "space-between" },
  body: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 28 },
  title: { fontFamily: fonts.displayBold, fontSize: 26, lineHeight: 32, color: colors.text, textAlign: "center", marginTop: 12 },
  text: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.text2, textAlign: "center", maxWidth: 320 },
  actions: { paddingHorizontal: 24, gap: 8 },
});
