import { useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Location from "expo-location";
import {
  Check,
  Maximize2,
  Minus,
  Plus,
  Clock,
  LocateFixed,
  MapPin,
  MapPinOff,
  PenLine,
  Trash2,
  Undo2,
  Wheat,
} from "@/components/icons";
import {
  areaText,
  outlineAreaHa,
  outlineCentre,
  scaleOutline,
} from "@shared/lib/geo/outline";
import { hasCode, useCreateFarm, useCrops, useFarms, useRegions, useSession } from "@/api";
import { OwnershipSection } from "@/components/farm/OwnershipSection";
import { OWNERSHIP_CONFLICT_CODES, emptyOwnership, validateOwnership, type Ownership } from "@shared/lib/kyc/ownership";
import { FarmMap } from "@/components/farm/FarmMap";
import {
  Alert,
  ApiErrorAlert,
  Button,
  ErrorState,
  ScreenHeader,
  Skeleton,
  TextField,
} from "@/components/ui";
import { centroid, formatCoord, zoneAt } from "@/lib/geo";
import { COVERAGE_TEXT, SOON_TEXT } from "@shared/lib/geo/coverage";
import { formatDecimal, parseDecimal } from "@/lib/money";
import { colors, fonts, radius, contentColumn } from "@/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Point = { lat: number; lon: number };

/** Área mínima da lavra (SPEC §4, C2). */
const MIN_AREA_HA = 0.25;
const norm = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/**
 * C2 · A minha lavra (RN-02, RN-03, RN-06). O agricultor marca o ponto, a área e a cultura, entre as que têm seguro
 * publicado na província do ponto (decisão 174). Textos de design/screens/C2-Lavra.dc.html e C-Estados.
 */
export default function Lavra() {
  const insets = useSafeAreaInsets();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const regions = useRegions();
  const farms = useFarms();
  const create = useCreateFarm();

  const last = farms.data?.at(-1);
  const [point, setPoint] = useState<Point | null>(null);
  const [area, setArea] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const [latText, setLatText] = useState("");
  const [lonText, setLonText] = useState("");
  const [areaError, setAreaError] = useState<string | null>(null);
  const [coordError, setCoordError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  // Decisão 186: desenhar o contorno da lavra (só no iOS, onde o mapa é nativo; o Android e a web marcam um ponto).
  const canDraw = Platform.OS === "ios";
  const [drawing, setDrawing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  // null = ainda não mexeu: mostra o contorno guardado da última lavra (se houver).
  const [outlineState, setOutline] = useState<Point[] | null>(null);
  const outline = outlineState ?? last?.outline ?? [];
  const [locError, setLocError] = useState<string | null>(null);
  const [outside, setOutside] = useState<null | "FORA" | "EM_BREVE">(null);
  const [crop, setCrop] = useState<string | null>(null);
  const [notifyAsked, setNotifyAsked] = useState(false);

  // Valores iniciais: a última lavra registada, se houver.
  const shownPoint = point ?? (last ? { lat: last.lat, lon: last.lon } : null);
  const areaValue = area ?? (last ? formatDecimal(last.areaHa) : "");
  // Centro das zonas onde já há seguro (as estações do Cuanza Sul).
  const center = useMemo(() => {
    const active = (regions.data ?? []).filter((r) => r.status !== "EM_BREVE");
    return active.length
      ? centroid(active.flatMap((r) => r.polygon))
      : { lat: -10.9, lon: 15.1 };
  }, [regions.data]);
  const zone =
    shownPoint && regions.data
      ? zoneAt(shownPoint.lat, shownPoint.lon, regions.data)
      : null;
  const active = zone?.status === "ACTIVA" ? zone : null;
  const municipio = active?.municipio ?? null;
  const crops = useCrops(active?.provincia ?? null);
  const options = active ? (crops.data ?? []) : [];
  const wanted = crop ?? last?.crop ?? null;
  const chosen =
    options.find((o) => wanted && norm(o.crop) === norm(wanted)) ??
    options[0] ??
    null;

  function choose(p: Point) {
    setPoint(p);
    setLatText(formatCoord(p.lat));
    setLonText(formatCoord(p.lon));
    setCoordError(null);
    create.reset();
  }

  /** Um ponto novo (toque fora do modo de desenho ou localização) apaga o contorno, que deixaria de bater certo. */
  function pickPoint(p: Point) {
    setOutline([]);
    choose(p);
  }

  function changeOutline(pts: Point[]) {
    setOutline(pts);
    const c = outlineCentre(pts);
    if (c) choose(c);
    if (pts.length >= 3) setArea(areaText(outlineAreaHa(pts)));
  }

  function applyManual(lat: string, lon: string) {
    setLatText(lat);
    setLonText(lon);
    const a = parseDecimal(lat);
    const b = parseDecimal(lon);
    if (
      Number.isFinite(a) &&
      Number.isFinite(b) &&
      Math.abs(a) <= 90 &&
      Math.abs(b) <= 180
    ) {
      setPoint({ lat: a, lon: b });
      setCoordError(null);
    } else {
      setCoordError(
        "Escreva a latitude e a longitude com vírgula, por exemplo -11,28 e 15,00.",
      );
    }
  }

  async function locateMe() {
    setLocating(true);
    setLocError(null);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== "granted") {
        setLocError(
          "Sem autorização para usar a localização. Toque no mapa ou escreva as coordenadas.",
        );
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      pickPoint({ lat: pos.coords.latitude, lon: pos.coords.longitude });
    } catch {
      setLocError(
        "Não conseguimos saber onde está. Toque no mapa ou escreva as coordenadas.",
      );
    } finally {
      setLocating(false);
    }
  }

  // Decisão 202: propriedade da terra (KYC simulado).
  const session = useSession();
  const accountName = session?.farmer.name ?? "";
  const [ownership, setOwnership] = useState<Ownership>(() => emptyOwnership(accountName));
  const [triedSave, setTriedSave] = useState(false);
  useEffect(() => {
    if (accountName) setOwnership((o) => (o.relation === "DONO" && !o.holderName ? { ...o, holderName: accountName } : o));
  }, [accountName]);

  function save() {
    const ha = parseDecimal(areaValue);
    const e =
      !Number.isFinite(ha) || ha <= 0
        ? "Escreva a área em hectares, por exemplo 1,5."
        : ha < MIN_AREA_HA
          ? "A área mínima é 0,25 ha. Confirme a área da lavra."
          : null;
    setAreaError(e);
    if (!shownPoint) {
      setCoordError("Marque a lavra no mapa ou escreva as coordenadas.");
      return;
    }
    if (e) return;
    if (zone?.status === "EM_BREVE") return setOutside("EM_BREVE");
    setTriedSave(true);
    if (Object.keys(validateOwnership(ownership)).length) return;
    create.mutate(
      {
        lat: shownPoint.lat,
        lon: shownPoint.lon,
        areaHa: ha,
        crop: chosen?.crop ?? "",
        ...(outline.length >= 3 ? { outline } : {}),
        ownership,
      },
      {
        onSuccess: (farm) => {
          if (from === "simular" && router.canGoBack()) router.back();
          else
            router.replace({
              pathname: "/inicio/simular",
              params: { farmId: farm.id },
            });
        },
        onError: (err) => {
          if (hasCode(err, "FORA_DA_REGIAO")) setOutside("FORA");
          if (hasCode(err, "EM_BREVE")) setOutside("EM_BREVE");
          if (hasCode(err, "AREA_INVALIDA"))
            setAreaError(err instanceof Error ? err.message : null);
        },
      },
    );
  }

  if (outside) {
    return (
      <View style={[styles.root, { paddingBottom: insets.bottom }]}>
        <ScreenHeader
          title="A minha lavra"
          back
          onBack={() => setOutside(null)}
        />
        <ErrorState
          icon={outside === "EM_BREVE" ? Clock : MapPinOff}
          title={
            outside === "EM_BREVE"
              ? "Em breve na sua zona"
              : "Região ainda não coberta"
          }
          text={
            notifyAsked
              ? "Pedido registado. Avisamos por SMS quando o seguro chegar à sua zona."
              : outside === "EM_BREVE"
                ? `${SOON_TEXT}. Ainda não pode contratar aqui. Avisamos por SMS quando abrir.`
                : `Por agora o seguro só cobre ${COVERAGE_TEXT}. Pode guardar a lavra e avisamos quando chegar à sua zona.`
          }
          primary={{
            label: "Mudar o ponto no mapa",
            onPress: () => setOutside(null),
          }}
          secondary={
            notifyAsked
              ? undefined
              : {
                  label: "Avisar-me quando houver",
                  onPress: () => setNotifyAsked(true),
                }
          }
        />
      </View>
    );
  }

  const drawControls = canDraw ? (
    <View
      style={styles.drawBar}
      accessibilityRole="radiogroup"
      accessibilityLabel="Como marcar a lavra"
    >
      <View style={styles.drawRow}>
        <Button
          size="sm"
          block={false}
          variant={drawing ? "secondary" : "primary"}
          label="Um ponto"
          icon={
            <MapPin
              size={18}
              color={drawing ? colors.primary : colors.surface}
              strokeWidth={1.75}
            />
          }
          onPress={() => setDrawing(false)}
        />
        <Button
          size="sm"
          block={false}
          variant={drawing ? "primary" : "secondary"}
          label="Desenhar a lavra"
          icon={
            <PenLine
              size={18}
              color={drawing ? colors.surface : colors.primary}
              strokeWidth={1.75}
            />
          }
          onPress={() => setDrawing(true)}
        />
      </View>
      {drawing || outline.length >= 3 ? (
        <Text style={styles.drawHint} accessibilityLiveRegion="polite">
          {outline.length < 3
            ? `Toque em cada canto da lavra, à volta.${outline.length ? ` ${outline.length} de pelo menos 3 cantos.` : ""}`
            : outlineAreaHa(outline) > 5
              ? `Área desenhada: ${areaText(outlineAreaHa(outline))} ha. O seguro aceita lavras até 5 ha: use Diminuir ou arraste os cantos.`
              : `Área desenhada: ${areaText(outlineAreaHa(outline))} ha. Arraste os cantos ou use Aumentar e Diminuir para acertar.`}
        </Text>
      ) : null}
      {outline.length ? (
        <View style={styles.drawRow}>
          {outline.length >= 3 ? (
            <>
              <Button
                size="sm"
                block={false}
                variant="tertiary"
                label="Diminuir"
                icon={
                  <Minus size={18} color={colors.primary} strokeWidth={1.75} />
                }
                onPress={() => changeOutline(scaleOutline(outline, 0.9))}
              />
              <Button
                size="sm"
                block={false}
                variant="tertiary"
                label="Aumentar"
                icon={
                  <Plus size={18} color={colors.primary} strokeWidth={1.75} />
                }
                onPress={() => changeOutline(scaleOutline(outline, 1.1))}
              />
            </>
          ) : null}
          <Button
            size="sm"
            block={false}
            variant="tertiary"
            label="Desfazer"
            icon={<Undo2 size={18} color={colors.primary} strokeWidth={1.75} />}
            onPress={() => changeOutline(outline.slice(0, -1))}
          />
          <Button
            size="sm"
            block={false}
            variant="tertiary"
            label="Limpar"
            icon={
              <Trash2 size={18} color={colors.primary} strokeWidth={1.75} />
            }
            onPress={() => setOutline([])}
          />
        </View>
      ) : null}
    </View>
  ) : null;

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScreenHeader
        title="A minha lavra"
        back={from === "simular" || from === "inicio"}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scroll, contentColumn]}
      >
        <View>
          {regions.isLoading ? (
            <Skeleton height={300} rounded={0} />
          ) : (
            <FarmMap
              regions={regions.data ?? []}
              point={shownPoint}
              center={center}
              onChange={pickPoint}
              height={300}
              drawing={drawing}
              outline={outline}
              onOutlineChange={changeOutline}
            />
          )}
          {canDraw ? (
            <View style={styles.expand}>
              <Button
                variant="secondary"
                size="sm"
                block={false}
                label="Ecrã inteiro"
                icon={
                  <Maximize2
                    size={18}
                    color={colors.primary}
                    strokeWidth={1.75}
                  />
                }
                onPress={() => setExpanded(true)}
              />
            </View>
          ) : null}
          <View style={styles.locate}>
            <Button
              variant="secondary"
              size="sm"
              block={false}
              label="Usar a minha localização"
              loadingLabel="A procurar…"
              loading={locating}
              onPress={locateMe}
              icon={
                <LocateFixed
                  size={18}
                  color={colors.primary}
                  strokeWidth={1.75}
                />
              }
            />
          </View>
        </View>

        <View
          style={[
            styles.sheet,
            contentColumn,
            { paddingBottom: 24 + insets.bottom },
          ]}
        >
          {drawControls}
          {/* Decisão 188: mapa em ecrã inteiro, com os controlos de desenho por baixo. */}
          <Modal
            visible={expanded}
            animationType="slide"
            presentationStyle="fullScreen"
            onRequestClose={() => setExpanded(false)}
          >
            <View style={[styles.full, { paddingTop: insets.top }]}>
              <FarmMap
                regions={regions.data ?? []}
                point={shownPoint}
                center={center}
                onChange={pickPoint}
                height={0}
                fill
                drawing={drawing}
                outline={outline}
                onOutlineChange={changeOutline}
              />
              <View
                style={[styles.fullBar, { paddingBottom: 12 + insets.bottom }]}
              >
                {drawControls}
                <Button
                  label="Pronto"
                  icon={
                    <Check size={18} color={colors.surface} strokeWidth={2} />
                  }
                  onPress={() => setExpanded(false)}
                />
              </View>
            </View>
          </Modal>
          {locError ? <Alert tone="warn">{locError}</Alert> : null}
          {regions.error ? <ApiErrorAlert error={regions.error} /> : null}
          {shownPoint ? (
            active ? (
              <Alert tone="success" title="Dentro da zona coberta.">
                {`${active.municipio}, ${active.provincia} · ${formatCoord(shownPoint.lat)} · ${formatCoord(shownPoint.lon)}`}
                {active.referencePoint
                  ? `\nA chuva da sua lavra conta pela estação ${active.referencePoint}.`
                  : ""}
              </Alert>
            ) : zone?.status === "EM_BREVE" ? (
              <Alert tone="warn" title="Em breve.">
                {`${SOON_TEXT}. · ${formatCoord(shownPoint.lat)} · ${formatCoord(shownPoint.lon)}`}
              </Alert>
            ) : (
              <Alert tone="error" title="Região ainda não coberta.">
                {`Por agora o seguro só cobre ${COVERAGE_TEXT}. · ${formatCoord(shownPoint.lat)} · ${formatCoord(shownPoint.lon)}`}
              </Alert>
            )
          ) : (
            <Alert tone="info">Toque no mapa para marcar a sua lavra.</Alert>
          )}

          <View style={styles.grid}>
            <View style={styles.flex}>
              <TextField
                label="Área (ha)"
                value={areaValue}
                onChangeText={(t) => {
                  setArea(t.replace(/[^0-9.,]/g, ""));
                  setAreaError(null);
                }}
                keyboardType="decimal-pad"
                error={areaError}
                style={{ fontVariant: ["tabular-nums"] }}
              />
            </View>
            <View style={styles.flex}>
              <Text style={styles.fl}>Município</Text>
              <View
                style={styles.readonly}
                accessible
                accessibilityLabel={`Município: ${municipio ?? "fora da zona coberta"}`}
              >
                <Text
                  style={[
                    styles.readonlyText,
                    !municipio && { color: colors.text2 },
                  ]}
                >
                  {municipio ?? "n/d"}
                </Text>
              </View>
            </View>
          </View>

          <View
            style={styles.cropWrap}
            accessibilityRole="radiogroup"
            accessibilityLabel="Cultura"
          >
            <Text style={styles.fl}>Cultura</Text>
            {!active ? (
              <Text style={styles.cropSub}>
                Marque a lavra no mapa para ver as culturas com seguro na sua
                zona.
              </Text>
            ) : crops.isLoading ? (
              <Skeleton height={56} />
            ) : options.length === 0 ? (
              <Alert tone="warn">
                Ainda não há um seguro publicado para a sua zona.
              </Alert>
            ) : (
              options.map((o) => {
                const on = chosen?.crop === o.crop;
                return (
                  <Pressable
                    key={o.crop}
                    onPress={() => setCrop(o.crop)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={`${o.label}. ${o.products.length > 1 ? `${o.products.length} épocas` : (o.products[0]?.windowLabel ?? "")}`}
                    style={[styles.crop, !on && styles.cropOff]}
                  >
                    <Wheat
                      size={22}
                      color={on ? colors.secondary : colors.text2}
                      strokeWidth={1.75}
                    />
                    <View style={styles.flex}>
                      <Text style={styles.cropTitle}>{o.label}</Text>
                      <Text style={styles.cropSub}>
                        {o.products.length > 1
                          ? `${o.products.length} épocas: escolha na simulação`
                          : (o.products[0]?.windowLabel ?? "")}
                      </Text>
                    </View>
                    {on ? (
                      <Check
                        size={20}
                        color={colors.secondary}
                        strokeWidth={2.25}
                      />
                    ) : null}
                  </Pressable>
                );
              })
            )}
          </View>

          {manual || Platform.OS === "web" ? (
            <View style={styles.grid}>
              <View style={styles.flex}>
                <TextField
                  label="Latitude"
                  value={latText}
                  onChangeText={(t) => applyManual(t, lonText)}
                  keyboardType="numbers-and-punctuation"
                  placeholder="-11,28"
                />
              </View>
              <View style={styles.flex}>
                <TextField
                  label="Longitude"
                  value={lonText}
                  onChangeText={(t) => applyManual(latText, t)}
                  keyboardType="numbers-and-punctuation"
                  placeholder="15,00"
                />
              </View>
            </View>
          ) : (
            <Button
              variant="tertiary"
              size="sm"
              block={false}
              style={styles.manual}
              label="Escrever as coordenadas à mão"
              onPress={() => setManual(true)}
            />
          )}
          {coordError ? <Alert tone="error">{coordError}</Alert> : null}

          <OwnershipSection
            value={ownership}
            onChange={setOwnership}
            errors={triedSave ? validateOwnership(ownership) : {}}
            accountName={accountName}
          />
          {triedSave && Object.keys(validateOwnership(ownership)).length ? (
            <Alert tone="error">Falta completar «A terra é sua?», em cima.</Alert>
          ) : null}

          {create.error && hasCode(create.error, ...OWNERSHIP_CONFLICT_CODES) ? (
            <Alert tone="error" title="Esta terra já está registada por outra pessoa.">
              {create.error instanceof Error ? create.error.message : ""}
            </Alert>
          ) : create.error &&
          !hasCode(create.error, "FORA_DA_REGIAO", "AREA_INVALIDA") ? (
            <ApiErrorAlert error={create.error} />
          ) : null}

          <Button
            label="Guardar lavra"
            loadingLabel="A guardar a lavra…"
            loading={create.isPending}
            disabled={Boolean(active) && options.length === 0}
            onPress={save}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1 },
  locate: { position: "absolute", right: 12, bottom: 24 },
  expand: { position: "absolute", right: 12, top: 12 },
  full: { flex: 1, backgroundColor: colors.bg },
  fullBar: {
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.surface,
  },
  sheet: {
    flexGrow: 1,
    marginTop: -12,
    padding: 24,
    paddingTop: 20,
    gap: 16,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  grid: { flexDirection: "row", gap: 12 },
  drawBar: { gap: 8 },
  drawRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  drawHint: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text2,
  },
  flex: { flex: 1 },
  fl: {
    fontFamily: fonts.bodySemibold,
    fontSize: 14,
    color: colors.text,
    marginBottom: 6,
  },
  readonly: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  readonlyText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 16,
    color: colors.text,
  },
  cropWrap: { gap: 8 },
  cropOff: { borderColor: colors.border, backgroundColor: colors.surface },
  crop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 56,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.secondary,
    backgroundColor: colors.successBg,
  },
  cropTitle: {
    fontFamily: fonts.bodySemibold,
    fontSize: 16,
    color: colors.text,
  },
  cropSub: { fontFamily: fonts.body, fontSize: 14, color: colors.text2 },
  manual: { alignSelf: "flex-start", paddingHorizontal: 0 },
});
