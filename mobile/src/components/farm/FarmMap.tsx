import { Linking, Platform, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, Polygon, UrlTile, type LatLng } from "react-native-maps";
import type { CoverageRegion } from "@shared/types";
import { colors, fonts } from "@/theme";

export type FarmMapProps = {
  regions: CoverageRegion[];
  point: { lat: number; lon: number } | null;
  center: { lat: number; lon: number };
  onChange: (p: { lat: number; lon: number }) => void;
  height: number;
};

const toLatLng = (lat: number, lon: number): LatLng => ({ latitude: lat, longitude: lon });

/**
 * Android sem chave Google Maps (decisão 96): o mapa de base é o OpenStreetMap (gratuito), em mosaicos
 * por cima de um MapView sem mapa da Google (`mapType="none"`). Atribuição obrigatória da OSM no canto.
 * O manifesto leva um valor fixo, não secreto, em `com.google.android.geo.API_KEY` (app.json): sem ele o
 * SDK do Android fecha a app ao abrir o mapa. A Google recusa esse valor; os mosaicos OSM não dependem dele.
 * iOS continua com o Apple Maps (gratuito, sem chave).
 */
const USE_OSM = Platform.OS === "android";
const OSM_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

/**
 * Mapa da lavra (C2, nativo): regiões cobertas sombreadas a verde massango, pino arrastável,
 * tocar no mapa move o pino. As coordenadas à mão e "Usar a minha localização" continuam na tela.
 * Na web: FarmMap.web.tsx (só coordenadas).
 */
export function FarmMap({ regions, point, center, onChange, height }: FarmMapProps) {
  const c = point ?? center;
  return (
    <View style={{ height }} accessibilityLabel="Mapa da lavra. Toque no mapa para marcar a lavra, ou escreva as coordenadas à mão.">
      <MapView
        style={StyleSheet.absoluteFill}
        initialRegion={{ ...toLatLng(c.lat, c.lon), latitudeDelta: 1.6, longitudeDelta: 1.6 }}
        onPress={(e) => onChange({ lat: e.nativeEvent.coordinate.latitude, lon: e.nativeEvent.coordinate.longitude })}
        mapType={USE_OSM ? "none" : "standard"}
        showsUserLocation={false}
        toolbarEnabled={false}
        maxZoomLevel={USE_OSM ? 19 : undefined}
      >
        {USE_OSM ? <UrlTile urlTemplate={OSM_TILES} maximumZ={19} tileSize={256} zIndex={-1} /> : null}
        {regions.map((r) => (
          <Polygon
            key={r.municipio}
            coordinates={r.polygon.map(([lat, lon]) => toLatLng(lat, lon))}
            fillColor={`${colors.secondary}26`}
            strokeColor={colors.secondary}
            strokeWidth={2}
            lineDashPattern={[6, 5]}
            tappable={false}
          />
        ))}
        {point ? (
          <Marker
            coordinate={toLatLng(point.lat, point.lon)}
            draggable
            pinColor={colors.primary}
            title="A minha lavra"
            onDragEnd={(e) => onChange({ lat: e.nativeEvent.coordinate.latitude, lon: e.nativeEvent.coordinate.longitude })}
          />
        ) : null}
      </MapView>
      {USE_OSM ? (
        <Text
          style={styles.attribution}
          accessibilityRole="link"
          onPress={() => void Linking.openURL("https://www.openstreetmap.org/copyright")}
        >
          © OpenStreetMap
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  attribution: {
    position: "absolute",
    right: 0,
    bottom: 0,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.text,
    backgroundColor: colors.surface,
    opacity: 0.85,
  },
});
