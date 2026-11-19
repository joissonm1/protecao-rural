import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { MapPin, MapPinPlus, Shield, Wheat } from "lucide-react-native";
import { useFarms, usePolicies } from "@/api";
import { Badge, Button, Card, ErrorState, ScreenHeader, Skeleton } from "@/components/ui";
import { formatCoord } from "@/lib/geo";
import { formatDecimal } from "@/lib/money";
import { colors, fonts, radius } from "@/theme";

/**
 * As minhas lavras (C2, decisão 110): lista das lavras registadas, com a apólice de cada uma,
 * "Simular para esta lavra" e "Registar nova lavra" (abre o C2 com o mapa).
 */
export default function Lavras() {
  const farms = useFarms();
  const policies = usePolicies();

  return (
    <View style={styles.root}>
      <ScreenHeader title="As minhas lavras" back />
      <ScrollView contentContainerStyle={styles.body}>
        {farms.isLoading ? (
          <Skeleton height={140} rounded={radius.card} />
        ) : farms.error ? (
          <ErrorState
            icon={MapPin}
            title="Não conseguimos mostrar as lavras"
            text="Verifique a ligação e tente outra vez."
            primary={{ label: "Tentar outra vez", onPress: () => void farms.refetch() }}
          />
        ) : !farms.data?.length ? (
          <Card style={styles.card}>
            <Text style={styles.title}>Ainda não registou nenhuma lavra.</Text>
            <Text style={styles.text}>Marque a lavra no mapa para ver quanto custa proteger a colheita.</Text>
          </Card>
        ) : (
          farms.data.map((f) => {
            const policy = policies.data?.find((p) => p.farm.id === f.id && p.status !== "TERMINADA");
            return (
              <Card key={f.id} style={styles.card}>
                <View style={styles.row}>
                  <View style={styles.icon}>
                    <Wheat size={22} color={colors.secondary} strokeWidth={1.75} />
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.title}>Lavra em {f.municipio}</Text>
                    <Text style={styles.text}>
                      {formatDecimal(f.areaHa)} ha · massango
                    </Text>
                  </View>
                  {policy ? <Badge label="Protegida" tone="ok" icon={Shield} /> : <Badge label="Sem seguro" tone="gray" />}
                </View>
                <Text style={styles.meta}>
                  {formatCoord(f.lat)} · {formatCoord(f.lon)} · ponto de satélite {f.pixel}
                </Text>
                {policy ? (
                  <Button
                    variant="secondary"
                    label={`Ver a apólice ${policy.id}`}
                    onPress={() => router.navigate({ pathname: "/apolice", params: { policyId: policy.id } })}
                  />
                ) : (
                  <Button label="Simular para esta lavra" onPress={() => router.navigate({ pathname: "/inicio/simular", params: { farmId: f.id } })} />
                )}
              </Card>
            );
          })
        )}
        <Button
          variant="tertiary"
          label="Registar nova lavra"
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
  card: { gap: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { width: 44, height: 44, borderRadius: radius.control, backgroundColor: colors.successBg, alignItems: "center", justifyContent: "center" },
  flex: { flex: 1 },
  title: { fontFamily: fonts.display, fontSize: 17, color: colors.text },
  text: { fontFamily: fonts.body, fontSize: 15, color: colors.text2, fontVariant: ["tabular-nums"] },
  meta: { fontFamily: fonts.body, fontSize: 13, color: colors.text2, fontVariant: ["tabular-nums"] },
});
