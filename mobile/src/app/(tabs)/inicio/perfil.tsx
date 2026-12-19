import { useEffect, useState } from "react";
import { Alert as RNAlert, AppState, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import Constants from "expo-constants";
import { useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  BellRing,
  BellOff,
  ChevronRight,
  CloudRain,
  Headset,
  HelpCircle,
  LogOut,
  MessageSquareText,
  Phone,
  PlayCircle,
  ScanFace,
  ShieldCheck,
  Wallet,
  UserPen,
  Wheat,
  type LucideIcon,
} from "@/components/icons";
import { logout, useSession } from "@/api";
import { ScreenHeader, Switch } from "@/components/ui";
import { ensureNotificationPermission, notificationPermission } from "@/lib/local-notify";
import { formatAoPhone } from "@/lib/phone";
import { setPref, usePrefs, type Prefs } from "@/lib/prefs";
import { colors, fonts, radius, contentColumn } from "@/theme";
import { authenticate, biometricAvailable, biometricKind, type BiometricKind } from "@/lib/biometric";

/** Perfil e definições (decisão 114): poucos itens, palavras simples, um toque para cada coisa. */
export default function Perfil() {
  const session = useSession();
  const prefs = usePrefs();
  const qc = useQueryClient();
  const farmer = session?.farmer;
  const initials = farmer?.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  function confirmLogout() {
    RNAlert.alert("Sair da conta?", "Para voltar a entrar, recebe um código por SMS.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: async () => {
          await logout(qc);
          router.replace({ pathname: "/entrar", params: { fim: "1" } });
        },
      },
    ]);
  }

  return (
    <View style={styles.root}>
      <ScreenHeader title="Perfil" back />
      <ScrollView contentContainerStyle={[styles.body, contentColumn]}>
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials ?? "?"}</Text>
          </View>
          {/* Nome e telefone com a largura toda; o selo vai por baixo (lado a lado partia o nome em várias linhas). */}
          <View style={styles.flex}>
            <Text style={styles.name} numberOfLines={2}>
              {farmer?.name ?? "n/d"}
            </Text>
            <Text style={styles.muted} numberOfLines={1}>
              {farmer ? formatAoPhone(farmer.phone) : ""}
            </Text>
            <View style={styles.verified}>
              <ShieldCheck size={16} color={colors.success} strokeWidth={2} />
              <Text style={styles.verifiedText}>Telefone confirmado</Text>
            </View>
          </View>
        </View>

        <Group title="A minha conta">
          <Row icon={UserPen} label="Corrigir o meu nome" onPress={() => router.push("/inicio/nome")} />
          <Row icon={Wheat} label="As minhas lavras" onPress={() => router.push("/inicio/lavras")} />
          <Row icon={Wallet} label="Pagamentos" onPress={() => router.navigate("/avisos/pagamentos")} />
        </Group>

        <BiometricGroup />

        <Group title="Avisos">
          <Toggle icon={MessageSquareText} label="Receber avisos por SMS" pref="smsAlerts" value={prefs.smsAlerts} />
          <Toggle icon={CloudRain} label="Avisos da chuva na minha zona" pref="rainAlerts" value={prefs.rainAlerts} />
          <Toggle icon={BellRing} label="Avisos de pagamento" pref="paymentAlerts" value={prefs.paymentAlerts} />
          <PhoneNotifications />
        </Group>

        <Group title="Ajuda">
          <Row icon={PlayCircle} label="Ver a introdução outra vez" onPress={() => router.push("/boas-vindas")} />
          <Row icon={Phone} label="Sem Internet? Use *123#" onPress={() => router.push("/ussd")} />
          <Row icon={Headset} label="Contactar" onPress={() => router.push("/inicio/contactar")} />
          <Row icon={HelpCircle} label="Fazer uma reclamação" onPress={() => router.navigate("/avisos/reclamacao")} />
        </Group>

        <Group title="Informação legal">
          <Row icon={FileText} label="Política de Privacidade" onPress={() => openLegal("privacidade")} />
          <Row icon={FileText} label="Termos e condições" onPress={() => openLegal("termos")} />
          <Row icon={FileText} label="Reembolso" onPress={() => openLegal("reembolso")} />
          <Row icon={FileText} label="Acessibilidade" onPress={() => openLegal("acessibilidade")} />
        </Group>

        <Pressable
          onPress={confirmLogout}
          accessibilityRole="button"
          style={({ pressed }) => [styles.logout, pressed && { backgroundColor: colors.errorBg }]}
        >
          <LogOut size={20} color={colors.error} strokeWidth={1.75} />
          <Text style={styles.logoutText}>Sair da conta</Text>
        </Pressable>

        <Text style={styles.version}>
          Protecção Rural {Constants.expoConfig?.version ?? ""}{"\n"}Protótipo do Hackathon NOSSA Seguros · ITEL 2026. Não é uma app oficial da NOSSA
          Seguros: não vende apólices nem faz pagamentos reais.
        </Text>
      </ScrollView>
    </View>
  );
}

/** Texto legal dentro da app (decisão 132): o mesmo da web, sem precisar do site. */
const openLegal = (slug: string) => router.push({ pathname: "/legal/[slug]", params: { slug } });

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Row({ icon: Icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.bg }]}>
      <View style={styles.rowIcon}>
        <Icon size={20} color={colors.primary} strokeWidth={1.75} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <ChevronRight size={20} color={colors.text3} strokeWidth={1.75} />
    </Pressable>
  );
}

/**
 * Notificações locais no telemóvel (decisão 126). Ligadas: nada a fazer. Por perguntar: pede autorização.
 * Recusadas: só o próprio agricultor as volta a ligar, nas Definições do telemóvel.
 */
function PhoneNotifications() {
  const [state, setState] = useState<"granted" | "denied" | "undetermined" | null>(null);
  useEffect(() => {
    const read = () => void notificationPermission().then(setState);
    read();
    const sub = AppState.addEventListener("change", (st) => st === "active" && read());
    return () => sub.remove();
  }, []);
  if (state === null || state === "granted") return null;
  return state === "denied" ? (
    <Row icon={BellOff} label="Notificações desligadas: abrir as Definições" onPress={() => void Linking.openSettings()} />
  ) : (
    <Row icon={BellRing} label="Mostrar os avisos como notificações" onPress={() => void ensureNotificationPermission().then(() => notificationPermission().then(setState))} />
  );
}

/** Face ID / impressão digital (decisão 131). Só aparece se o telemóvel tiver o rosto ou o dedo registado. */
function BiometricGroup() {
  const prefs = usePrefs();
  const [kind, setKind] = useState<BiometricKind | null>(null);
  useEffect(() => {
    void biometricAvailable().then(async (ok) => setKind(ok ? await biometricKind() : null));
  }, []);
  if (!kind) return null;
  const label = `Entrar com o ${kind}`;
  return (
    <Group title="Segurança">
      <View style={styles.row}>
        <View style={styles.rowIcon}>
          <ScanFace size={20} color={colors.primary} strokeWidth={1.75} />
        </View>
        <Text style={styles.rowLabel}>{label}</Text>
        <Switch
          value={prefs.biometricLock}
          onValueChange={async (v) => {
            // Ligar só depois de a pessoa se identificar uma vez; desligar não pede nada.
            if (v && !(await authenticate(`Ligar o ${kind}`))) return;
            await setPref("biometricLock", v);
          }}
          accessibilityLabel={label}
        />
      </View>
    </Group>
  );
}

function Toggle({ icon: Icon, label, pref, value }: { icon: LucideIcon; label: string; pref: keyof Prefs; value: boolean }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Icon size={20} color={colors.primary} strokeWidth={1.75} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={(v) => void setPref(pref, v)}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 24, paddingBottom: 40 },
  flex: { flex: 1 },
  profile: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: colors.surface, borderRadius: radius.card, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, padding: 14 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primaryDeep, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.surface },
  name: { fontFamily: fonts.display, fontSize: 18, color: colors.text },
  muted: { fontFamily: fonts.body, fontSize: 15, color: colors.text2, marginTop: 2 },
  verified: { alignSelf: "flex-start", marginTop: 8, flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: colors.successBg, borderRadius: radius.chip, paddingHorizontal: 10, paddingVertical: 4 },
  verifiedText: { fontFamily: fonts.bodySemibold, fontSize: 13, color: colors.successFg },
  group: { gap: 8 },
  groupTitle: { fontFamily: fonts.bodySemibold, fontSize: 13, color: colors.text2, textTransform: "uppercase", letterSpacing: 0.8, marginLeft: 4 },
  card: { backgroundColor: colors.surface, borderRadius: radius.card, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 56, paddingHorizontal: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rowIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primaryTint, alignItems: "center", justifyContent: "center" },
  rowLabel: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 16, color: colors.text },
  logout: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, minHeight: 52, borderRadius: radius.card, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, backgroundColor: colors.surface },
  logoutText: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.error },
  version: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.text3, textAlign: "center" },
});
