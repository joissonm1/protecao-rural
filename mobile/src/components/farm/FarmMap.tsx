import { StyleSheet, View } from "react-native";
import MapView, { Marker, Polygon, type LatLng } from "react-native-maps";
import type { CoverageRegion } from "@shared/types";
import { colors } from "@/theme";

export type FarmMapProps = {
  regions: CoverageRegion[];
  point: { lat: number; lon: number } | null;
  center: { lat: number; lon: number };
  onChange: (p: { lat: number; lon: number }) => void;
  height: number;
};

const toLatLng = (lat: number, lon: number): LatLng => ({ latitude: lat, longitude: lon });

/**
 * Mapa da lavra (C2, nativo): regiões cobertas sombreadas a verde massango, pino arrastável,
 * tocar no mapa move o pino. Apple Maps (iOS) / Google Maps (Android), com a atribuição do fornecedor.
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
        mapType="standard"
        showsUserLocation={false}
        toolbarEnabled={false}
      >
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
    </View>
  );
}
