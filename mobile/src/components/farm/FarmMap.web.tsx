import { useEffect, useRef } from "react";
import { View } from "react-native";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { colors } from "@/theme";
import type { FarmMapProps } from "./FarmMap";

/**
 * Versão web da app (decisão 110): Leaflet (BSD-2, sem react-leaflet) com mosaicos OpenStreetMap e
 * atribuição visível. Regiões cobertas a verde massango; tocar no mapa move o ponto da lavra.
 */
export function FarmMap({ regions, point, center, onChange, height }: FarmMapProps) {
  const el = useRef<HTMLDivElement | null>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.CircleMarker | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { zoomControl: true }).setView([center.lat, center.lon], 8);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m);
    m.on("click", (e: L.LeafletMouseEvent) => onChangeRef.current({ lat: e.latlng.lat, lon: e.latlng.lng }));
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
      marker.current = null;
    };
  }, [center.lat, center.lon]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const layers = regions.map((r) =>
      L.polygon(
        r.polygon.map(([lat, lon]) => [lat, lon] as [number, number]),
        { color: colors.secondary, weight: 2, fillColor: colors.secondary, fillOpacity: 0.12 },
      )
        .bindTooltip(r.municipio)
        .addTo(m),
    );
    return () => layers.forEach((l) => l.remove());
  }, [regions]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (!point) {
      marker.current?.remove();
      marker.current = null;
      return;
    }
    if (!marker.current) {
      marker.current = L.circleMarker([point.lat, point.lon], {
        radius: 10,
        color: "#ffffff",
        weight: 3,
        fillColor: colors.primary,
        fillOpacity: 1,
      }).addTo(m);
    } else {
      marker.current.setLatLng([point.lat, point.lon]);
    }
  }, [point]);

  return (
    <View style={{ height }} accessibilityRole="image" accessibilityLabel="Mapa da lavra: toque para marcar o sítio da lavra">
      <div ref={el} style={{ width: "100%", height: "100%" }} />
    </View>
  );
}
