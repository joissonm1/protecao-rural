"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type * as L from "leaflet";
import type { CoverageRegion } from "@/types";
import { colors } from "@/lib/tokens";
import { regionsCenter } from "./region";

export type Point = { lat: number; lon: number };

/**
 * Mapa da lavra com Leaflet (BSD-2) directo, sem react-leaflet (decisão 40).
 * Mosaicos do OpenStreetMap com atribuição visível; zonas cobertas sombreadas (em breve: tracejadas); pino arrastável.
 * Clicar no mapa põe o pino. `onTilesFailed`: os mosaicos não carregaram (sem Internet) → coordenadas à mão.
 */
export default function LavraMap({
  regions,
  value,
  onChange,
  onTilesFailed,
}: {
  regions: CoverageRegion[];
  value: Point | null;
  onChange: (p: Point) => void;
  onTilesFailed: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const lib = useRef<typeof L | null>(null);
  const cb = useRef({ onChange, onTilesFailed });
  cb.current = { onChange, onTilesFailed };

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((mod) => {
      if (cancelled || !box.current || map.current) return;
      const Lf = (mod.default ?? mod) as typeof L;
      lib.current = Lf;
      const m = Lf.map(box.current, { zoomControl: true, attributionControl: true }).setView(regionsCenter(regions), 7);
      // Enquadra todas as zonas (as activas e as em breve), para o agricultor ver onde já há seguro.
      const all = regions.flatMap((r) => r.polygon);
      if (all.length) m.fitBounds(Lf.latLngBounds(all), { padding: [16, 16] });
      m.attributionControl.setPrefix(false);
      let loaded = 0;
      let failed = 0;
      Lf.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      })
        .on("tileload", () => (loaded += 1))
        .on("tileerror", () => {
          failed += 1;
          if (failed >= 4 && loaded === 0) cb.current.onTilesFailed();
        })
        .addTo(m);
      for (const r of regions) {
        const soon = r.status === "EM_BREVE";
        // Em breve: contorno tracejado e sem cor de fundo forte (o estado também vai em texto na legenda).
        Lf.polygon(r.polygon, {
          color: soon ? colors.text2 : colors.secondary,
          weight: 2,
          dashArray: soon ? "6 6" : undefined,
          fillColor: soon ? colors.text2 : colors.secondary,
          fillOpacity: soon ? 0.06 : 0.15,
        })
          .bindTooltip(soon ? `${r.provincia} · em breve` : `${r.municipio} · ${r.referencePoint ?? r.provincia}`, { sticky: true })
          .addTo(m);
      }
      m.on("click", (e: L.LeafletMouseEvent) => cb.current.onChange({ lat: round(e.latlng.lat), lon: round(e.latlng.lng) }));
      map.current = m;
      if (value) placeMarker(value);
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- o mapa cria-se uma vez; o pino segue `value` no efeito abaixo
  }, [regions]);

  function placeMarker(p: Point) {
    const Lf = lib.current;
    const m = map.current;
    if (!Lf || !m) return;
    if (!marker.current) {
      const icon = Lf.divIcon({
        className: "",
        html: '<span class="block size-7 -translate-x-1/2 -translate-y-full"><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" fill="' + colors.primary + '" stroke="' + colors.surface + '" stroke-width="1.5"/><circle cx="12" cy="10" r="2.6" fill="' + colors.surface + '"/></svg></span>',
        iconSize: [0, 0],
      });
      marker.current = Lf.marker([p.lat, p.lon], { draggable: true, icon, keyboard: true, title: "Ponto da lavra", alt: "Ponto da lavra" })
        .on("dragend", () => {
          const ll = marker.current!.getLatLng();
          cb.current.onChange({ lat: round(ll.lat), lon: round(ll.lng) });
        })
        .addTo(m);
    } else marker.current.setLatLng([p.lat, p.lon]);
    if (!m.getBounds().contains([p.lat, p.lon])) m.panTo([p.lat, p.lon]);
  }

  useEffect(() => {
    if (value) placeMarker(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value?.lat, value?.lon]);

  return (
    <div
      ref={box}
      role="application"
      aria-label="Mapa da lavra. Toque no mapa para marcar a lavra ou arraste o pino."
      className="h-[280px] w-full bg-primary-tint md:h-[360px] md:rounded-card"
    />
  );
}

const round = (v: number) => Math.round(v * 10_000) / 10_000;
