import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, CircleCheck, CircleDollarSign, Clock, MessageSquareText, UserPlus } from "lucide-react-native";
import { Alert, Button } from "@/components/ui";
import { Symbol } from "@/components/brand/Symbol";
import { LanguagePicker } from "@/components/brand/LanguagePicker";
import { useTopInset } from "@/components/shell/insets";
import { COOP_DEMO, type CoopStatus } from "@/lib/coop-demo";
import { useT, type MsgKey } from "@/i18n";
import { colors, contentColumn, fonts, radius, TOUCH_MIN } from "@/theme";

/**
 * Modo cooperativa (decisão 143), em DEMONSTRAÇÃO: muitos agricultores não têm smartphone, e a cooperativa
 * (FRESAN, doc 01) é quem os ajuda a aderir (RN-25). Aqui o líder vê os membros e o estado de cada um.
 * Dados fictícios de src/lib/coop-demo.ts; a ligação ao servidor está descrita em docs/cooperativa-app.md.
 */
const STATUS: Record<CoopStatus, { label: MsgKey; fg: string; bg: string; Icon: typeof CircleCheck }> = {
  protected: { label: "coop.status.protected", fg: colors.successFg, bg: colors.successBg, Icon: CircleCheck },
  pending: { label: "coop.status.pending", fg: colors.warningFg, bg: colors.warningBg, Icon: Clock },
  paid: { label: "coop.status.paid", fg: colors.infoFg, bg: colors.infoBg, Icon: CircleDollarSign },
};

export default function Cooperativa() {
  const { t } = useT();
  const top = useTopInset();
  const insets = useSafeAreaInsets();
  const [enrollInfo, setEnrollInfo] = useState(false);
  const members = COOP_DEMO.members;
  const count = (s: CoopStatus) => members.filter((m) => m.status === s).length;

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
      <StatusBar style="light" />
      <View style={styles.hero}>
        <Image source={require("../../assets/fotos/lavoura.jpg")} style={styles.heroPhoto} resizeMode="cover" accessibilityLabel="Membros de uma cooperativa a trabalhar na lavra" />
        <View style={styles.heroShade} />
        <View style={[styles.heroTop, { paddingTop: top + 8 }]}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/entrar"))}
            accessibilityRole="button"
            accessibilityLabel={t("coop.back")}
            style={styles.roundBtn}
          >
            <ArrowLeft size={22} color={colors.surface} strokeWidth={1.75} />
          </Pressable>
          <LanguagePicker tone="onPhoto" />
        </View>
        <View style={styles.heroText}>
          <View style={styles.badge}>
            <Symbol size={18} tone="onDark" />
            <Text style={styles.badgeText}>{t("coop.badge")}</Text>
          </View>
          <Text style={styles.heroTitle} accessibilityRole="header">
            {COOP_DEMO.name}
          </Text>
          <Text style={styles.heroSub}>{COOP_DEMO.zone}</Text>
        </View>
      </View>

      {/* Números da cooperativa, numa faixa e não em cartões */}
      <View style={styles.band}>
        <Stat value={members.length} label={t("coop.members")} />
        <View style={styles.sep} />
        <Stat value={count("protected")} label={t("coop.protected")} />
        <View style={styles.sep} />
        <Stat value={count("pending")} label={t("coop.pending")} />
        <View style={styles.sep} />
        <Stat value={count("paid")} label={t("coop.paid")} />
      </View>

      <View style={[styles.body, contentColumn]}>
        <Text style={styles.lead}>{t("coop.lead")}</Text>
        <Button variant="primary" label={t("coop.enroll")} icon={<UserPlus size={20} color={colors.surface} strokeWidth={1.75} />} onPress={() => setEnrollInfo(true)} />
        {enrollInfo ? <Alert tone="info">{t("coop.enrollSoon")}</Alert> : null}

        <Text style={styles.section}>{t("coop.list")}</Text>
        <View style={styles.list}>
          {members.map((m, i) => {
            const st = STATUS[m.status];
            const initials = m.name
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("");
            return (
              <View key={m.id} style={[styles.row, i > 0 && styles.rowLine]} accessible accessibilityLabel={`${m.name}, ${m.village}: ${t(st.label)}`}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={styles.name}>{m.name}</Text>
                  <Text style={styles.meta}>
                    {m.village}
                    {!m.smartphone ? " · SMS" : ""}
                  </Text>
                </View>
                <View style={[styles.status, { backgroundColor: st.bg }]}>
                  <st.Icon size={16} color={st.fg} strokeWidth={2} />
                  <Text style={[styles.statusText, { color: st.fg }]}>{t(st.label)}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.note}>
          <MessageSquareText size={18} color={colors.text2} strokeWidth={1.75} />
          <Text style={styles.noteText}>
            {t("coop.noPhone")}. {t("common.demoData")}: {t("coop.demoNote")}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  hero: { height: 300, backgroundColor: colors.primaryDeep, justifyContent: "space-between" },
  heroPhoto: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  heroShade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 150, backgroundColor: "rgba(11,32,18,0.55)" },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16 },
  roundBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryDeep, alignItems: "center", justifyContent: "center" },
  heroText: { paddingHorizontal: 20, paddingBottom: 20, gap: 4 },
  badge: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", marginBottom: 6 },
  badgeText: { fontFamily: fonts.bodySemibold, fontSize: 13, color: colors.accent, letterSpacing: 0.5, textTransform: "uppercase" },
  heroTitle: { fontFamily: fonts.displayBold, fontSize: 28, lineHeight: 34, color: colors.surface },
  heroSub: { fontFamily: fonts.body, fontSize: 15, color: colors.textOnDark },
  band: { flexDirection: "row", backgroundColor: colors.primaryDeep, paddingVertical: 16, paddingHorizontal: 8 },
  stat: { flex: 1, alignItems: "center", gap: 2 },
  statValue: { fontFamily: fonts.displayBold, fontSize: 26, color: colors.accent, fontVariant: ["tabular-nums"] },
  statLabel: { fontFamily: fonts.body, fontSize: 13, color: colors.textOnDark },
  sep: { width: 1, backgroundColor: "rgba(255,255,255,0.15)", marginVertical: 4 },
  body: { paddingHorizontal: 20, paddingTop: 24, gap: 16 },
  lead: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.text },
  section: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.text, marginTop: 12 },
  list: { backgroundColor: colors.surface, borderRadius: radius.card, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 64, paddingHorizontal: 14, paddingVertical: 10 },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.borderSubtle },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.earthTint, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.earth },
  flex: { flex: 1 },
  name: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.text },
  meta: { fontFamily: fonts.body, fontSize: 14, color: colors.text2, marginTop: 2 },
  status: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, minHeight: 28, borderRadius: radius.chip },
  statusText: { fontFamily: fonts.bodySemibold, fontSize: 13 },
  note: { flexDirection: "row", gap: 10, alignItems: "flex-start", paddingTop: 4, minHeight: TOUCH_MIN },
  noteText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2 },
});
