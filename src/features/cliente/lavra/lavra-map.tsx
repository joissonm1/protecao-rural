"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type * as L from "leaflet";
import type { CoverageRegion } from "@/types";
import { colors } from "@/lib/tokens";
import { regionsCenter } from "./region";
import { REFERENCE_RADIUS_KM } from "@/lib/geo/coverage";

export type Point = { lat: number; lon: number };

/**
 * Mapa da lavra com Leaflet (BSD-2) directo, sem react-leaflet (decisão 40).
 * Mosaicos do OpenStreetMap com atribuição visível (os da CARTO pedem chave). Decisão 178: cada zona coberta é o
 * círculo de 20 km de uma estação, com o marcador da estação ao centro; o nome aparece ao passar o rato e, a partir do
 * zoom 9, fica sempre à vista (antes disso as estações próximas tapavam-se). Cada província tem uma etiqueta.
 * Em breve: tracejado. Pino da lavra arrastável.
 * Clicar no mapa põe o pino. Decisão 186: com `drawing`, cada toque acrescenta um canto ao contorno da lavra (`outline`),
 * e os cantos unem-se numa área verde; o pino fica no centro dela. `onTilesFailed`: os mosaicos não carregaram (sem Internet) → coordenadas à mão.
 */
export default function LavraMap({
  regions,
  value,
  onChange,
  onTilesFailed,
  drawing = false,
  outline = [],
  onOutlineChange,
  expanded = false,
}: {
  regions: CoverageRegion[];
  value: Point | null;
  onChange: (p: Point) => void;
  onTilesFailed: () => void;
  drawing?: boolean;
  outline?: Point[];
  onOutlineChange?: (pts: Point[]) => void;
  /** Ecrã inteiro (decisão 188): o contentor muda de tamanho e o Leaflet tem de o voltar a medir. */
  expanded?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const lib = useRef<typeof L | null>(null);
  const shape = useRef<L.LayerGroup | null>(null);
  const cb = useRef({
    onChange,
    onTilesFailed,
    drawing,
    outline,
    onOutlineChange,
  });
  cb.current = { onChange, onTilesFailed, drawing, outline, onOutlineChange };

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((mod) => {
      if (cancelled || !box.current || map.current) return;
      const Lf = (mod.default ?? mod) as typeof L;
      lib.current = Lf;
      const m = Lf.map(box.current, {
        zoomControl: true,
        attributionControl: true,
      }).setView(regionsCenter(regions), 7);
      // Começa ajustado aos círculos onde já há seguro (decisão 188); com lavra já marcada, perto dela.
      const active = regions.filter((r) => r.status !== "EM_BREVE");
      const all = (active.length ? active : regions).flatMap((r) => r.polygon);
      if (cb.current.outline.length >= 3)
        m.fitBounds(
          Lf.latLngBounds(
            cb.current.outline.map((p) => [p.lat, p.lon] as [number, number]),
          ),
          { padding: [32, 32], maxZoom: 17 },
        );
      else if (value) m.setView([value.lat, value.lon], 12);
      else if (all.length)
        m.fitBounds(Lf.latLngBounds(all), { padding: [6, 6] });
      m.attributionControl.setPrefix(false);
      let loaded = 0;
      let failed = 0;
      Lf.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      })
        .on("tileload", () => (loaded += 1))
        .on("tileerror", () => {
          failed += 1;
          if (failed >= 4 && loaded === 0) cb.current.onTilesFailed();
        })
        .addTo(m);
      const zones: L.Circle[] = [];
      for (const r of regions) {
        const soon = r.status === "EM_BREVE";
        // Em breve: contorno tracejado e sem cor de fundo forte (o estado também vai em texto na legenda).
        // Círculo verdadeiro de 20 km (decisão 188): borda fina, que engrossa um pouco só quando se aproxima o mapa.
        const [cLat, cLon] = centre(r.polygon);
        const zone = Lf.circle([cLat, cLon], {
          radius: REFERENCE_RADIUS_KM * 1000,
          color: soon ? colors.text2 : colors.secondary,
          weight: 1,
          opacity: 0.8,
          dashArray: soon ? "6 6" : undefined,
          fillColor: soon ? colors.text2 : colors.secondary,
          fillOpacity: soon ? 0.05 : 0.1,
        });
        zones.push(zone);
        zone
          .bindTooltip(
            soon
              ? `${r.provincia} · em breve`
              : `${r.municipio} · ${r.referencePoint ?? r.provincia}`,
            { sticky: true },
          )
          .addTo(m);
        if (r.referencePoint && !soon) {
          const [lat, lon] = centre(r.polygon);
          Lf.marker([lat, lon], {
            icon: Lf.divIcon({
              className: "",
              html: stationHtml(r.referencePoint),
              iconSize: [0, 0],
            }),
            keyboard: false,
          })
            .bindTooltip(`Estação ${r.referencePoint} · ${r.municipio}`, {
              direction: "top",
              offset: [0, -8],
            })
            .on("click", (e: L.LeafletMouseEvent) =>
              cb.current.onChange({
                lat: round(e.latlng.lat),
                lon: round(e.latlng.lng),
              }),
            )
            .addTo(m);
        }
      }
      // Uma etiqueta por província, acima das suas zonas.
      for (const [prov, polys] of Object.entries(groupBy(regions))) {
        const pts = polys.flat();
        const top = Math.max(...pts.map((p) => p[0]));
        const lon = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        Lf.marker([top + 0.08, lon], {
          icon: Lf.divIcon({
            className: "",
            html: provinceHtml(prov),
            iconSize: [0, 0],
          }),
          interactive: false,
          keyboard: false,
        }).addTo(m);
      }
      // Nomes das estações só a partir do zoom 9 (antes tapavam-se uns aos outros); ao passar o rato há sempre a dica.
      const zoomed = () =>
        box.current
          ?.querySelectorAll<HTMLElement>(".pr-station-label")
          .forEach((el) => {
            el.style.display = m.getZoom() >= 9 ? "inline" : "none";
          });
      const restroke = () => {
        const z = m.getZoom();
        for (const c of zones)
          c.setStyle({ weight: z >= 12 ? 2 : z >= 9 ? 1.5 : 1 });
      };
      m.on("zoomend", restroke);
      restroke();
      m.on("zoomend", zoomed);
      zoomed();
      m.on("click", (e: L.LeafletMouseEvent) => {
        const p = { lat: round(e.latlng.lat), lon: round(e.latlng.lng) };
        const c = cb.current;
        if (c.drawing && c.onOutlineChange)
          c.onOutlineChange([...c.outline, p]);
        else c.onChange(p);
      });
      map.current = m;
      if (value) placeMarker(value);
      drawOutline();
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      marker.current = null;
      shape.current = null;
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
        html:
          '<span class="block size-7 -translate-x-1/2 -translate-y-full"><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" fill="' +
          colors.primary +
          '" stroke="' +
          colors.surface +
          '" stroke-width="1.5"/><circle cx="12" cy="10" r="2.6" fill="' +
          colors.surface +
          '"/></svg></span>',
        iconSize: [0, 0],
      });
      marker.current = Lf.marker([p.lat, p.lon], {
        draggable: true,
        icon,
        keyboard: true,
        title: "Ponto da lavra",
        alt: "Ponto da lavra",
      })
        .on("dragend", () => {
          const ll = marker.current!.getLatLng();
          cb.current.onChange({ lat: round(ll.lat), lon: round(ll.lng) });
        })
        .addTo(m);
    } else marker.current.setLatLng([p.lat, p.lon]);
    marker.current.setOpacity(cb.current.outline.length >= 3 ? 0 : 1);
    // Decisão 188: um ponto novo aproxima o mapa até se ver a lavra (para acertar o sítio com precisão).
    if (m.getZoom() < 13) m.setView([p.lat, p.lon], 14);
    else if (!m.getBounds().contains([p.lat, p.lon])) m.panTo([p.lat, p.lon]);
  }

  /** Contorno da lavra: os cantos (pontos brancos) unidos numa área verde. */
  function drawOutline() {
    const Lf = lib.current;
    const m = map.current;
    if (!Lf || !m) return;
    shape.current?.remove();
    const pts = cb.current.outline.map(
      (p) => [p.lat, p.lon] as [number, number],
    );
    if (!pts.length) {
      shape.current = null;
      return;
    }
    const g = Lf.layerGroup();
    if (pts.length >= 3)
      Lf.polygon(pts, {
        color: colors.primary,
        weight: 3,
        fillColor: colors.accent,
        fillOpacity: 0.35,
        interactive: false,
      }).addTo(g);
    else if (pts.length === 2)
      Lf.polyline(pts, {
        color: colors.primary,
        weight: 3,
        interactive: false,
      }).addTo(g);
    // Cantos como pequenos círculos, arrastáveis para acertar a área (decisão 188).
    pts.forEach((p, i) => {
      Lf.marker(p, {
        draggable: true,
        keyboard: false,
        title: `Canto ${i + 1}`,
        icon: Lf.divIcon({
          className: "",
          html: `<span style="display:block;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:${colors.surface};border:3px solid ${colors.primary};box-shadow:0 1px 3px rgba(0,0,0,.35)"></span>`,
          iconSize: [0, 0],
        }),
      })
        .on("dragend", (e) => {
          const ll = (e.target as L.Marker).getLatLng();
          const next = [...cb.current.outline];
          next[i] = { lat: round(ll.lat), lon: round(ll.lng) };
          cb.current.onOutlineChange?.(next);
        })
        .addTo(g);
    });
    shape.current = g.addTo(m);
    if (pts.length === 3 && m.getZoom() < 14)
      m.fitBounds(Lf.latLngBounds(pts), { padding: [40, 40], maxZoom: 17 });
  }

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const t = setTimeout(() => m.invalidateSize(), 60);
    return () => clearTimeout(t);
  }, [expanded]);

  // Cursor em cruz ao desenhar. Por estilo e não por className: o React apagaria as classes que o Leaflet põe no contentor.
  useEffect(() => {
    if (box.current) box.current.style.cursor = drawing ? "crosshair" : "";
  }, [drawing]);

  useEffect(() => {
    drawOutline();
    marker.current?.dragging?.[outline.length >= 3 ? "disable" : "enable"]();
    marker.current?.setOpacity(outline.length >= 3 ? 0 : 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outline]);

  useEffect(() => {
    if (value) placeMarker(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value?.lat, value?.lon]);

  return (
    <div
      ref={box}
      role="application"
      aria-label={
        drawing
          ? "Mapa da lavra. Toque em cada canto da lavra para desenhar a área."
          : "Mapa da lavra. Toque no mapa para marcar a lavra ou arraste o pino."
      }
      className={
        expanded
          ? "h-full w-full bg-primary-tint"
          : "h-[280px] w-full bg-primary-tint md:h-[360px] md:rounded-card"
      }
    />
  );
}

/** Legenda do mapa, por baixo dele (fora do contentor do botão «Usar a minha localização»). */
export function MapLegend() {
  return (
    <ul
      className="flex flex-wrap gap-x-4 gap-y-1 text-caption text-text-2"
      aria-label="Legenda do mapa"
    >
      <li className="flex items-center gap-1.5">
        <span
          className="inline-block size-3 rounded-full border border-secondary bg-secondary/15"
          aria-hidden
        />
        Zona com seguro (20 km à volta da estação)
      </li>
      <li className="flex items-center gap-1.5">
        <span
          className="inline-block size-3 rounded-full border-2 border-white bg-info shadow"
          aria-hidden
        />
        Estação que mede a chuva
      </li>
      <li className="flex items-center gap-1.5">
        <span
          className="inline-block size-3 rounded-full bg-primary"
          aria-hidden
        />
        A sua lavra
      </li>
      <li className="flex items-center gap-1.5">
        <span
          className="inline-block size-3 rounded-sm border-2 border-primary bg-accent/40"
          aria-hidden
        />
        Área desenhada
      </li>
    </ul>
  );
}

/** Centro de um círculo de zona (média dos vértices = estação). */
function centre(poly: [number, number][]): [number, number] {
  return [
    poly.reduce((a, p) => a + p[0], 0) / poly.length,
    poly.reduce((a, p) => a + p[1], 0) / poly.length,
  ];
}

function groupBy(
  regions: CoverageRegion[],
): Record<string, [number, number][][]> {
  const out: Record<string, [number, number][][]> = {};
  for (const r of regions) (out[r.provincia] ??= []).push(r.polygon);
  return out;
}

const esc = (t: string) =>
  t.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!,
  );

/** Marcador da estação: ponto azul com anel branco e o nome numa etiqueta ao lado. */
function stationHtml(name: string): string {
  return (
    `<span style="position:absolute;transform:translate(-7px,-7px);display:flex;align-items:center;gap:6px;white-space:nowrap;pointer-events:none">` +
    `<span style="width:14px;height:14px;border-radius:50%;background:${colors.info};border:2.5px solid #fff;box-shadow:0 1px 4px rgba(12,31,58,.35)"></span>` +
    `<span class="pr-station-label" style="display:none;font:600 11px/1.2 var(--font-body,system-ui);color:${colors.text};background:rgba(255,255,255,.92);padding:2px 6px;border-radius:6px;box-shadow:0 1px 3px rgba(12,31,58,.18)">${esc(name)}</span>` +
    `</span>`
  );
}

/** Etiqueta da província (texto em maiúsculas pequenas, como nos mapas impressos). */
function provinceHtml(name: string): string {
  return (
    `<span style="position:absolute;transform:translate(-50%,-100%);white-space:nowrap;pointer-events:none;` +
    `font:700 12px/1 var(--font-display,system-ui);letter-spacing:.08em;text-transform:uppercase;color:${colors.primaryDeep};` +
    `text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 6px #fff">${esc(name)}</span>`
  );
}

const round = (v: number) => Math.round(v * 10_000) / 10_000;
