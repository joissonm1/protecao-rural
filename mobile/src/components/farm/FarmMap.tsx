import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import MapView, {
  Circle,
  Marker,
  Polygon,
  Polyline,
  type LatLng,
} from "react-native-maps";
import type { CoverageRegion } from "@shared/types";
import { colors, fonts } from "@/theme";

export type FarmMapProps = {
  regions: CoverageRegion[];
  point: { lat: number; lon: number } | null;
  center: { lat: number; lon: number };
  onChange: (p: { lat: number; lon: number }) => void;
  height: number;
  /** Decisão 186: com `drawing`, cada toque acrescenta um canto ao contorno da lavra; os cantos unem-se numa área. */
  drawing?: boolean;
  outline?: { lat: number; lon: number }[];
  onOutlineChange?: (pts: { lat: number; lon: number }[]) => void;
};

const toLatLng = (lat: number, lon: number): LatLng => ({
  latitude: lat,
  longitude: lon,
});

/**
 * iOS: Apple Maps (gratuito, sem chave). O Android usa FarmMap.android.tsx (Leaflet numa WebView, decisão 140)
 * e a web FarmMap.web.tsx; os tipos das props ficam aqui.
 */

/** Centro do círculo de uma zona (média dos vértices = a estação). */
const centre = (poly: [number, number][]) => ({
  lat: poly.reduce((a, p) => a + p[0], 0) / poly.length,
  lon: poly.reduce((a, p) => a + p[1], 0) / poly.length,
});

/** Uma etiqueta por província, por cima das suas zonas. */
function provinceLabels(regions: CoverageRegion[]) {
  const by = new Map<string, [number, number][]>();
  for (const r of regions)
    by.set(r.provincia, [...(by.get(r.provincia) ?? []), ...r.polygon]);
  return [...by.entries()].map(([name, pts]) => ({
    name,
    lat: Math.max(...pts.map((p) => p[0])) + 0.08,
    lon: pts.reduce((a, p) => a + p[1], 0) / pts.length,
  }));
}

/**
 * Mapa da lavra (C2, nativo): zonas cobertas sombreadas a verde (as em breve a cinzento), com o marcador da estação
 * ao centro de cada zona (decisão 178/181: o nome aparece quando se aproxima o mapa, para não se taparem), uma
 * etiqueta por província e a legenda por cima do canto do mapa. Pino arrastável; tocar no mapa move o pino.
 */
export function FarmMap({
  regions,
  point,
  center,
  onChange,
  height,
  drawing = false,
  outline = [],
  onOutlineChange,
}: FarmMapProps) {
  const c = point ?? center;
  const [zoomed, setZoomed] = useState(Boolean(point));
  return (
    <View
      style={{ height }}
      accessibilityLabel="Mapa da lavra. Toque no mapa para marcar a lavra, ou escreva as coordenadas à mão."
    >
      <MapView
        style={StyleSheet.absoluteFill}
        initialRegion={{
          ...toLatLng(c.lat, c.lon),
          latitudeDelta: point ? 1.6 : 3.6,
          longitudeDelta: point ? 1.6 : 3.6,
        }}
        onPress={(e) => {
          const p = {
            lat: e.nativeEvent.coordinate.latitude,
            lon: e.nativeEvent.coordinate.longitude,
          };
          if (drawing && onOutlineChange) onOutlineChange([...outline, p]);
          else onChange(p);
        }}
        mapType="standard"
        showsUserLocation={false}
        toolbarEnabled={false}
        onRegionChangeComplete={(r) => setZoomed(r.latitudeDelta < 0.9)}
      >
        {regions.map((r, i) => (
          <Polygon
            key={`${r.municipio}-${i}`}
            coordinates={r.polygon.map(([lat, lon]) => toLatLng(lat, lon))}
            fillColor={
              r.status === "EM_BREVE"
                ? `${colors.text2}10`
                : `${colors.secondary}26`
            }
            strokeColor={
              r.status === "EM_BREVE" ? colors.text2 : colors.secondary
            }
            strokeWidth={2}
            lineDashPattern={[6, 5]}
            tappable={false}
          />
        ))}
        {regions
          .filter((r) => r.referencePoint && r.status !== "EM_BREVE")
          .map((r, i) => {
            const at = centre(r.polygon);
            return (
              <Marker
                key={`st-${r.referencePoint}-${i}`}
                coordinate={toLatLng(at.lat, at.lon)}
                anchor={{ x: 0.06, y: 0.5 }}
                title={`Estação ${r.referencePoint}`}
                description={r.municipio}
                tracksViewChanges={false}
                onPress={() => onChange({ lat: at.lat, lon: at.lon })}
              >
                <View
                  style={styles.station}
                  accessibilityLabel={`Estação ${r.referencePoint}`}
                >
                  <View style={styles.dot} />
                  {zoomed ? (
                    <Text style={styles.stationName}>{r.referencePoint}</Text>
                  ) : null}
                </View>
              </Marker>
            );
          })}
        {provinceLabels(regions).map((p) => (
          <Marker
            key={`pv-${p.name}`}
            coordinate={toLatLng(p.lat, p.lon)}
            tracksViewChanges={false}
            tappable={false}
          >
            <Text style={styles.province}>{p.name.toUpperCase()}</Text>
          </Marker>
        ))}
        {outline.length >= 3 ? (
          <Polygon
            coordinates={outline.map((p) => toLatLng(p.lat, p.lon))}
            fillColor={`${colors.accent}66`}
            strokeColor={colors.primary}
            strokeWidth={3}
            tappable={false}
          />
        ) : outline.length === 2 ? (
          <Polyline
            coordinates={outline.map((p) => toLatLng(p.lat, p.lon))}
            strokeColor={colors.primary}
            strokeWidth={3}
          />
        ) : null}
        {outline.map((p, i) => (
          <Circle
            key={`v-${i}`}
            center={toLatLng(p.lat, p.lon)}
            radius={6}
            fillColor={colors.surface}
            strokeColor={colors.primary}
            strokeWidth={2}
          />
        ))}
        {point && outline.length < 3 ? (
          <Marker
            coordinate={toLatLng(point.lat, point.lon)}
            draggable
            pinColor={colors.primary}
            title="A minha lavra"
            onDragEnd={(e) =>
              onChange({
                lat: e.nativeEvent.coordinate.latitude,
                lon: e.nativeEvent.coordinate.longitude,
              })
            }
          />
        ) : null}
      </MapView>
      <View style={styles.legend} pointerEvents="none">
        <View style={styles.legendRow}>
          <View style={styles.legendZone} />
          <Text style={styles.legendText}>Zona com seguro (20 km)</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.dot, styles.legendDot]} />
          <Text style={styles.legendText}>Estação da chuva</Text>
        </View>
        {outline.length >= 3 ? (
          <View style={styles.legendRow}>
            <View style={styles.legendArea} />
            <Text style={styles.legendText}>A sua lavra</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  legendArea: {
    width: 12,
    height: 12,
    borderRadius: 2,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: `${colors.accent}66`,
  },
  station: { flexDirection: "row", alignItems: "center", gap: 5 },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.info,
    borderWidth: 2.5,
    borderColor: "#fff",
    shadowColor: colors.primaryDeep,
    shadowOpacity: 0.35,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  stationName: {
    fontFamily: fonts.bodySemibold,
    fontSize: 11,
    color: colors.text,
    backgroundColor: "rgba(255,255,255,0.92)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: "hidden",
  },
  province: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.primaryDeep,
    textShadowColor: "#fff",
    textShadowRadius: 4,
  },
  legend: {
    position: "absolute",
    left: 8,
    top: 8,
    backgroundColor: "rgba(255,255,255,0.94)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,
  },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendZone: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.secondary,
    backgroundColor: `${colors.secondary}26`,
  },
  legendDot: { width: 12, height: 12, borderWidth: 2 },
  legendText: { fontFamily: fonts.body, fontSize: 11, color: colors.text },
});
