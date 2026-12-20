import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  DOC_TYPES,
  KYC_LABEL,
  RELATIONS,
  expectedKyc,
  type Ownership,
  type OwnershipErrors,
} from "@shared/lib/kyc/ownership";
import { CircleCheck, Clock } from "@/components/icons";
import { Badge, Card, Checkbox, RadioCard, TextField } from "@/components/ui";
import { colors, fonts, radius } from "@/theme";

/**
 * C2 · «A terra é sua?» na app (KYC simulado, decisão 202). A fotografia do documento é simulada: a app ainda não
 * tem câmara instalada, por isso o botão só marca que o documento foi mostrado. A API recusa a terra de outra pessoa.
 */
export function OwnershipSection({
  value: o,
  onChange,
  errors,
  accountName,
}: {
  value: Ownership;
  onChange: (o: Ownership) => void;
  errors: OwnershipErrors;
  accountName: string;
}) {
  const set = (patch: Partial<Ownership>) => onChange({ ...o, ...patch });
  const kyc = expectedKyc(o, accountName);
  const docs = o.relation === "ARRENDATARIO" ? DOC_TYPES.filter((d) => d.value === "CONTRATO_ARRENDAMENTO" || d.value === "TITULO_CONCESSAO") : DOC_TYPES;

  return (
    <Card style={styles.card} accessibilityLabel="A terra é sua?">
      <View style={styles.head}>
        <Text style={styles.title}>A terra é sua?</Text>
        <Badge label="Verificação simulada" tone="gray" />
      </View>
      <Text style={styles.text}>
        Pedimos o documento da terra para ninguém poder registar a lavra de outra pessoa. Se a mesma terra ou o mesmo documento já estiverem registados por outra pessoa, a lavra não é guardada.
      </Text>

      <Text style={styles.label}>Que relação tem com a terra?</Text>
      {RELATIONS.map((r) => (
        <RadioCard
          key={r.value}
          label={r.label}
          selected={o.relation === r.value}
          onPress={() =>
            set({
              relation: r.value,
              docType: r.value === "ARRENDATARIO" ? "CONTRATO_ARRENDAMENTO" : o.docType === "CONTRATO_ARRENDAMENTO" ? "TITULO_CONCESSAO" : o.docType,
              holderName: r.value === "DONO" ? accountName : o.relation === "DONO" ? "" : o.holderName,
            })
          }
        >
          <Text style={styles.hint}>{r.hint}</Text>
        </RadioCard>
      ))}

      <Text style={styles.label}>Documento da terra</Text>
      {docs.map((d) => (
        <RadioCard key={d.value} label={d.label} selected={o.docType === d.value} onPress={() => set({ docType: d.value })} />
      ))}

      <TextField label="Número do documento" value={o.docNumber} onChangeText={(t) => set({ docNumber: t })} error={errors.docNumber} autoCapitalize="characters" />
      <TextField
        label={o.relation === "DONO" ? "Nome no documento" : "Nome do dono da terra"}
        value={o.holderName}
        onChangeText={(t) => set({ holderName: t })}
        error={errors.holderName}
      />
      {o.relation !== "DONO" ? (
        <TextField
          label="BI do dono da terra"
          value={o.holderDocument ?? ""}
          onChangeText={(t) => set({ holderDocument: t.toUpperCase() })}
          error={errors.holderDocument}
          autoCapitalize="characters"
          placeholder="006123456LA041"
        />
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ checked: o.photoAttached }}
        accessibilityHint="Simulado: nenhuma fotografia é enviada."
        onPress={() => set({ photoAttached: !o.photoAttached })}
        style={[styles.photo, o.photoAttached && styles.photoOn, !!errors.photo && !o.photoAttached && styles.photoErr]}
      >
        {o.photoAttached ? <CircleCheck size={20} color={colors.primary} /> : null}
        <Text style={[styles.photoText, o.photoAttached && { color: colors.primary }]}>
          {o.photoAttached ? "Documento mostrado" : "Mostrar o documento à câmara"}
        </Text>
      </Pressable>
      <Text style={[styles.hint, !!errors.photo && !o.photoAttached && { color: colors.error }]}>
        {errors.photo && !o.photoAttached ? errors.photo : "Simulado: nenhuma fotografia é enviada."}
      </Text>

      <Checkbox
        label="Declaro que a informação é verdadeira e que posso segurar esta lavra. Registar a terra de outra pessoa cancela a apólice."
        checked={o.declaration}
        onChange={(v) => set({ declaration: v })}
      />
      {errors.declaration && !o.declaration ? <Text style={[styles.hint, { color: colors.error }]}>{errors.declaration}</Text> : null}

      <View style={styles.result} accessibilityLiveRegion="polite">
        {kyc.status === "VERIFICADA" ? <CircleCheck size={20} color={colors.success} /> : <Clock size={20} color={colors.warning} />}
        <Text style={styles.resultText}>
          <Text style={styles.strong}>{KYC_LABEL[kyc.status]}</Text> ao guardar. {kyc.reason}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" },
  title: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.text },
  text: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.text2 },
  label: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.text, marginTop: 4 },
  hint: { fontFamily: fonts.body, fontSize: 13, color: colors.text2 },
  photo: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  photoOn: { borderColor: colors.primary, borderWidth: 2 },
  photoErr: { borderColor: colors.error },
  photoText: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.text },
  result: { flexDirection: "row", gap: 8, padding: 12, borderRadius: radius.sm, backgroundColor: colors.surfaceMuted },
  resultText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text },
  strong: { fontFamily: fonts.bodyBold },
});
