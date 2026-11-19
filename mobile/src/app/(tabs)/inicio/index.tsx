import { Redirect, router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { CloudRain, MapPinPlus, Shield, Wheat } from "lucide-react-native";
import { usePolicies, useSession } from "@/api";
import { Button, Card, ScreenHeader, Skeleton, StatusBadge } from "@/components/ui";
import { formatDayMonthShort } from "@/lib/dates";
import { formatKzApp } from "@/lib/money";
import { colors, fonts, radius } from "@/theme";

/**
 * Início: sem apólice abre Simular (C3); com apólice mostra um cartão por apólice com atalhos
 * (o detalhe está no separador Apólice) e "Proteger outra lavra" (C2 → C3 → C4, decisão 97).
 */
export default function Inicio() {
  const session = useSession();
  const policies = usePolicies();
  const open = policies.data?.filter((x) => x.status !== "TERMINADA") ?? [];

  if (policies.isLoading) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Início" />
        <View style={styles.body}>
          <Skeleton height={140} rounded={radius.card} />
        </View>
      </View>
    );
  }
  if (!open.length) return <Redirect href="/inicio/simular" />;

  const first = session?.farmer.name.split(" ")[0];
  return (
    <View style={styles.root}>
      <ScreenHeader title="Início" />
      <ScrollView contentContainerStyle={styles.body}>
        {first ? <Text style={styles.h1}>Olá, {first}</Text> : null}
        {open.map((p) => (
        <Card key={p.id} style={styles.card}>
          <View style={styles.row}>
            <Shield size={22} color={colors.primary} strokeWidth={1.75} />
            <Text style={styles.number}>{p.id}</Text>
          </View>
          <StatusBadge kind="policy" status={p.status} />
          <Text style={styles.text}>
            Capital {formatKzApp(p.capital)} · cobertura {formatDayMonthShort(p.windowStart)} – {formatDayMonthShort(p.windowEnd)}
          </Text>
          <Button label="Ver a minha apólice" onPress={() => router.navigate({ pathname: "/apolice", params: { policyId: p.id } })} />
          {p.status !== "PENDENTE_PAGAMENTO" ? (
            <Button
              variant="secondary"
              label="Chuva na minha zona"
              icon={<CloudRain size={20} color={colors.primary} strokeWidth={1.75} />}
              onPress={() => router.navigate({ pathname: "/apolice/chuva", params: { policyId: p.id } })}
            />
          ) : null}
        </Card>
        ))}
        <Button
          variant="secondary"
          label="As minhas lavras"
          icon={<Wheat size={20} color={colors.primary} strokeWidth={1.75} />}
          onPress={() => router.push("/inicio/lavras")}
        />
        <Button
          variant="tertiary"
          label="Proteger outra lavra"
          icon={<MapPinPlus size={20} color={colors.primary} strokeWidth={1.75} />}
          onPress={() => router.push({ pathname: "/lavra", params: { from: "inicio" } })}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 16 },
  h1: { fontFamily: fonts.displayBold, fontSize: 26, color: colors.text },
  card: { gap: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  number: { fontFamily: fonts.displayBold, fontSize: 18, color: colors.primary, fontVariant: ["tabular-nums"] },
  text: { fontFamily: fonts.body, fontSize: 16, color: colors.text, fontVariant: ["tabular-nums"] },
});
