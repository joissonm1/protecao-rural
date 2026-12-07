import { useEffect, useState } from "react";
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { ChevronRight, ShieldCheck } from "lucide-react-native";
import { ArtHeroSavanna, Glyph, type GlyphName } from "@/components/art";
import { usePolicies, useSession } from "@/api";
import { Skeleton } from "@/components/ui";
import { formatDayMonthLong } from "@/lib/dates";
import { colors, fonts, radius, contentColumn, useSideGutter } from "@/theme";
import { useTopInset } from "@/components/shell/insets";

/**
 * Início (decisão 114, estilo "super-app"): saudação, estado da protecção em palavras simples
 * e atalhos grandes. Os números ficam nos ecrãs de detalhe. Substitui o redireccionamento para o C3.
 */
export default function Inicio() {
  const gutter = useSideGutter(); // iPad: saudação alinhada com a coluna
  const session = useSession();
  const policies = usePolicies();
  const top = useTopInset();
  const open = policies.data?.filter((x) => x.status !== "ENCERRADA" && x.status !== "CANCELADA") ?? [];
  const active = open.find((p) => p.status === "ACTIVA");
  const pending = open.find((p) => p.status === "PENDENTE_PAGAMENTO");
  const first = session?.farmer.name.split(" ")[0];
  const initials = session?.farmer.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const enter = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [enter]);
  const rise = (i: number) => ({
    opacity: enter,
    transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [16 + i * 8, 0] }) }],
  });

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: top + 12 }, gutter ? { paddingHorizontal: 20 + gutter } : null]}>
        <View style={styles.flex}>
          <Text style={styles.hello}>{first ? `Olá, ${first}` : "Olá"}</Text>
          <Text style={styles.sub}>NOSSA · Protecção Rural</Text>
        </View>
        <Pressable
          onPress={() => router.push("/inicio/perfil")}
          accessibilityRole="button"
          accessibilityLabel="Abrir o perfil e as definições"
          style={({ pressed }) => [styles.avatar, pressed && { opacity: 0.8 }]}
        >
          <Text style={styles.avatarText}>{initials ?? "?"}</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={[styles.body, contentColumn]}>
        <Animated.View style={rise(0)}>
          {policies.isLoading ? (
            <Skeleton height={168} rounded={20} />
          ) : active ? (
            <Pressable
              onPress={() => router.navigate({ pathname: "/apolice", params: { policyId: active.id } })}
              accessibilityRole="button"
              style={({ pressed }) => [styles.hero, styles.heroOn, pressed && styles.pressed]}
            >
              <View style={styles.heroArt} pointerEvents="none">
                <ArtHeroSavanna width={146} />
              </View>
              <View style={styles.heroBadge}>
                <ShieldCheck size={16} color={colors.accent} strokeWidth={2} />
                <Text style={styles.heroBadgeText}>Protegida</Text>
              </View>
              <Text style={[styles.heroTitle, styles.heroNarrow]}>A sua lavra em {active.farm.municipio} está protegida</Text>
              <Text style={[styles.heroText, styles.heroNarrow]}>Estamos a medir a chuva até {formatDayMonthLong(active.windowEnd)}. Avisamos se houver novidades.</Text>
              <View style={styles.heroLink}>
                <Text style={styles.heroLinkText}>Ver a minha apólice</Text>
                <ChevronRight size={18} color={colors.surface} strokeWidth={2} />
              </View>
            </Pressable>
          ) : pending ? (
            <Pressable
              onPress={() => router.navigate({ pathname: "/apolice", params: { policyId: pending.id } })}
              accessibilityRole="button"
              style={({ pressed }) => [styles.hero, styles.heroWarn, pressed && styles.pressed]}
            >
              <Text style={styles.heroTitleDark}>Falta pagar para ficar protegida</Text>
              <Text style={styles.heroTextDark}>A sua lavra em {pending.farm.municipio} ainda não está protegida. Termine o pagamento.</Text>
              <View style={styles.heroLink}>
                <Text style={[styles.heroLinkText, { color: colors.warningFg }]}>Terminar o pagamento</Text>
                <ChevronRight size={18} color={colors.warningFg} strokeWidth={2} />
              </View>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => router.push("/inicio/simular")}
              accessibilityRole="button"
              style={({ pressed }) => [styles.hero, styles.heroOn, pressed && styles.pressed]}
            >
              <View style={styles.heroArt} pointerEvents="none">
                <ArtHeroSavanna width={146} />
              </View>
              <Text style={[styles.heroTitle, styles.heroNarrow]}>Proteja a colheita da sua lavra</Text>
              <Text style={[styles.heroText, styles.heroNarrow]}>Veja quanto custa e quanto pode receber. Leva dois minutos.</Text>
              <View style={styles.heroCta}>
                <Text style={styles.heroCtaText}>Começar</Text>
              </View>
            </Pressable>
          )}
        </Animated.View>

        <Animated.View style={rise(1)}>
          <Text style={styles.section}>O que quer fazer?</Text>
          <View style={styles.grid}>
            <Tile glyph="simular" label="Simular" tint={colors.successBg} onPress={() => router.push("/inicio/simular")} />
            <Tile glyph="lavras" label="As minhas lavras" tint={colors.successBg} onPress={() => router.push("/inicio/lavras")} />
            <Tile
              glyph="chuva"
              label="Chuva na zona"
              tint={colors.infoBg}
              onPress={() => router.navigate(active ? { pathname: "/apolice/chuva", params: { policyId: active.id } } : "/apolice")}
            />
            <Tile glyph="pagamentos" label="Pagamentos" tint={colors.primaryTint} onPress={() => router.navigate("/avisos/pagamentos")} />
            <Tile glyph="apolice" label="Apólice" tint={colors.primaryTint} onPress={() => router.navigate("/apolice")} />
            <Tile glyph="novaLavra" label="Nova lavra" tint={colors.warningBg} onPress={() => router.push({ pathname: "/lavra", params: { from: "inicio" } })} />
          </View>
        </Animated.View>

        <Animated.View style={[styles.tip, rise(2)]}>
          <Text style={styles.tipTitle}>Sem Internet?</Text>
          <Text style={styles.tipText}>Marque *123# em qualquer telemóvel para ver a sua protecção.</Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function Tile({ glyph, label, tint, onPress }: { glyph: GlyphName; label: string; tint: string; onPress: () => void }) {
  const s = useState(() => new Animated.Value(1))[0];
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => Animated.spring(s, { toValue: 0.97, bounciness: 0, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(s, { toValue: 1, bounciness: 0, useNativeDriver: true }).start()}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.tileWrap}
    >
      <Animated.View style={[styles.tile, { transform: [{ scale: s }] }]}>
        <View style={[styles.tileIcon, { backgroundColor: tint }]}>
          <Glyph name={glyph} size={34} />
        </View>
        <Text style={styles.tileLabel} numberOfLines={2}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingBottom: 12, backgroundColor: colors.bg },
  hello: { fontFamily: fonts.displayBold, fontSize: 28, color: colors.text },
  sub: { fontFamily: fonts.body, fontSize: 14, color: colors.text2, marginTop: 2 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: fonts.displayBold, fontSize: 17, color: colors.surface },
  body: { padding: 20, paddingTop: 8, gap: 24, paddingBottom: 32 },
  hero: { borderRadius: 16, padding: 20, gap: 10, overflow: "hidden", minHeight: 168 },
  heroArt: { position: "absolute", right: -6, bottom: -4 },
  heroNarrow: { maxWidth: "68%" },
  heroOn: { backgroundColor: colors.primary },
  heroWarn: { backgroundColor: colors.warningBg, borderWidth: 1, borderColor: colors.warning },
  pressed: { opacity: 0.92, transform: [{ scale: 0.99 }] },
  heroBadge: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.12)", borderRadius: radius.chip, paddingHorizontal: 10, paddingVertical: 4 },
  heroBadgeText: { fontFamily: fonts.bodySemibold, fontSize: 13, color: colors.surface },
  heroTitle: { fontFamily: fonts.displayBold, fontSize: 22, lineHeight: 28, color: colors.surface },
  heroText: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.textOnDark },
  heroTitleDark: { fontFamily: fonts.displayBold, fontSize: 21, lineHeight: 27, color: colors.warningFg },
  heroTextDark: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.warningFg },
  heroLink: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  heroLinkText: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.surface },
  heroCta: { alignSelf: "flex-start", backgroundColor: colors.accent, borderRadius: radius.control, paddingHorizontal: 22, paddingVertical: 12, marginTop: 6 },
  heroCtaText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.primaryHover },
  section: { fontFamily: fonts.display, fontSize: 18, color: colors.text, marginBottom: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -5 },
  tileWrap: { width: "33.333%", padding: 5 },
  tile: { backgroundColor: colors.surface, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, paddingVertical: 14, paddingHorizontal: 6, alignItems: "center", gap: 8, minHeight: 104 },
  tileIcon: { width: 52, height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  tileLabel: { fontFamily: fonts.bodySemibold, fontSize: 13.5, lineHeight: 17, color: colors.text, textAlign: "center" },
  tip: { backgroundColor: colors.surface, borderRadius: 14, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  tipTitle: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.text },
  tipText: { fontFamily: fonts.body, fontSize: 15, color: colors.text2, marginTop: 2 },
});
