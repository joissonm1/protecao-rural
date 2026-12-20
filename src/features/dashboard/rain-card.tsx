"use client";
import { useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { AngolaMap, type MapSelectionMode, type MapTheme } from "@/components/AngolaMap";
import { RainChart } from "@/components/domain/rain-chart";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ANGOLA_PROVINCE_BY_ID, type AngolaProvince, type AngolaProvinceId } from "@/data/angolaProvinces";
import { cn } from "@/lib/utils";
import { ProvinceSheetBody } from "./province-sheet-body";
import type { Dashboard } from "@/types";

/** Azul NOSSA (--color-primary-deep): cor de selecção no mapa. Hex porque o AngolaMap calcula o contraste do rótulo. */
const SELECTED_FILL = "#143057";
const HOVER_FILL = "#8fa7c6";
const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;
const ZOOM_STEP = 0.35;
const DRAG_THRESHOLD_PX = 4;

const THEMES: readonly (readonly [MapTheme, string])[] = [
  ["atlas", "Atlas"],
  ["minimal", "Minimalista"],
  ["regions", "Regiões"],
];

const MODES: readonly (readonly [MapSelectionMode, string])[] = [
  ["single", "Única"],
  ["multiple", "Múltipla"],
];

/** Grupo de botões segmentados (um activo de cada vez). */
function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-0.5 rounded-lg bg-surface-muted p-0.5">
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={cn(
            "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors",
            value === id ? "bg-primary-deep text-white shadow-sm" : "text-text-2 hover:text-text",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function ToolbarCheck({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium whitespace-nowrap text-text-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="cursor-pointer accent-primary-deep"
      />
      {label}
    </label>
  );
}

function ZoomButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-text-2 hover:bg-primary-tint disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

/** Cartão "Chuva acumulada · estações da carteira" do G2. */
export function RainCard({ d }: { d: Dashboard }) {
  const hasSeries = d.rainSeries.length > 0;

  // Ferramentas do AngolaMap
  const [theme, setTheme] = useState<MapTheme>("atlas");
  const [selectionMode, setSelectionMode] = useState<MapSelectionMode>("single");
  const [selectedIds, setSelectedIds] = useState<AngolaProvinceId[]>([]);
  const [showLabels, setShowLabels] = useState(true);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Sheet lateral
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetProvinceId, setSheetProvinceId] = useState<AngolaProvinceId | null>(null);
  const sheetProvince = sheetProvinceId ? ANGOLA_PROVINCE_BY_ID[sheetProvinceId] : null;

  // Arrastar (pan) quando há zoom
  const dragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const zoomIn = () => setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  const zoomOut = () =>
    setZoom((z) => {
      const next = Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2)));
      if (next === MIN_ZOOM) setPan({ x: 0, y: 0 });
      return next;
    });
  const resetView = () => {
    setZoom(MIN_ZOOM);
    setPan({ x: 0, y: 0 });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= MIN_ZOOM) return;
    dragRef.current = { active: true, moved: false, startX: e.clientX, startY: e.clientY, originX: pan.x, originY: pan.y };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > DRAG_THRESHOLD_PX || Math.abs(dy) > DRAG_THRESHOLD_PX) drag.moved = true;
    setPan({ x: drag.originX + dx, y: drag.originY + dy });
  };
  const onPointerEnd = () => {
    dragRef.current.active = false;
  };

  const handleProvinceClick = (province: AngolaProvince) => {
    // Um arrasto não conta como clique.
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    setSheetProvinceId(province.id);
    setSheetOpen(true);
  };

  const handleSelectionMode = (mode: MapSelectionMode) => {
    setSelectionMode(mode);
    if (mode === "single") setSelectedIds((ids) => ids.slice(-1));
  };

  return (
    <section aria-labelledby="rain-title" className="flex min-w-0">
      <Card className="flex min-w-0 flex-1 flex-col gap-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="rain-title" className="text-section font-semibold">
              Chuva acumulada · estações da carteira
            </h2>
            <p className="text-small text-text-2">
              Época {d.season} · fonte de decisão e confirmação
            </p>
          </div>
          <div className="flex gap-1.5">
            <Badge tone="neu">INAMET + CHIRPS</Badge>
            <Badge tone="gray">ERA5-Land</Badge>
          </div>
        </div>

        {hasSeries ? (
          <RainChart data={d.rainSeries} triggerMm={d.triggerMm} exitMm={d.exitMm} height={260} />
        ) : (
          <>
            {/* Ferramentas do mapa */}
            <div
              role="toolbar"
              aria-label="Ferramentas do mapa de Angola"
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
            >
              <div className="flex flex-wrap items-center gap-3">
                <Segmented label="Estilo visual do mapa" options={THEMES} value={theme} onChange={setTheme} />
                <Segmented
                  label="Modo de seleção"
                  options={MODES}
                  value={selectionMode}
                  onChange={handleSelectionMode}
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <ToolbarCheck label="Rótulos" checked={showLabels} onChange={setShowLabels} />
                <span className="h-4 w-px bg-border" aria-hidden />
                <div className="flex items-center gap-1">
                  <ZoomButton label="Reduzir zoom" disabled={zoom <= MIN_ZOOM} onClick={zoomOut}>
                    <Minus className="size-3.5" aria-hidden />
                  </ZoomButton>
                  <span className="w-11 text-center font-mono text-xs text-text-2 tabular-nums">
                    {Math.round(zoom * 100)}%
                  </span>
                  <ZoomButton label="Aumentar zoom" disabled={zoom >= MAX_ZOOM} onClick={zoomIn}>
                    <Plus className="size-3.5" aria-hidden />
                  </ZoomButton>
                  <ZoomButton
                    label="Ajustar visualização"
                    disabled={zoom === MIN_ZOOM && pan.x === 0 && pan.y === 0}
                    onClick={resetView}
                  >
                    <RotateCcw className="size-3.5" aria-hidden />
                  </ZoomButton>
                </div>
              </div>
            </div>

            {/* Palco do mapa */}
            <div
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerEnd}
              onPointerLeave={onPointerEnd}
              className={cn(
                "relative flex h-[420px] items-center justify-center overflow-hidden rounded-card border border-border-subtle p-3",
                "bg-surface-muted",
                zoom > MIN_ZOOM && "cursor-grab active:cursor-grabbing",
              )}
            >
              <div
                className="flex h-full w-full items-center justify-center"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: "center center",
                  transition: dragRef.current.active ? "none" : "transform 160ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                <AngolaMap
                  theme={theme}
                  selectionMode={selectionMode}
                  selectedIds={selectedIds}
                  onSelectionChange={setSelectedIds}
                  onProvinceClick={handleProvinceClick}
                  showLabels={showLabels}
                  selectedColor={SELECTED_FILL}
                  hoverColor={HOVER_FILL}
                  showNeighbors={false}
                  style={{ backgroundColor: "transparent" }}
                  className="h-full max-h-full w-auto max-w-full"
                />
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Sheet que vem da direita ao clicar numa província */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="sm:max-w-xl">
          {sheetProvince && (
            <>
              <SheetHeader>
                <p className="font-mono text-xs text-text-2 tabular-nums">
                  {sheetProvince.id} · {sheetProvince.region}
                </p>
                <SheetTitle>{sheetProvince.name}</SheetTitle>
                <SheetDescription>{sheetProvince.summary}</SheetDescription>
              </SheetHeader>

              <dl className="divide-y divide-border-subtle border-t border-border-subtle text-sm">
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-text-2">Capital</dt>
                  <dd className="font-medium">{sheetProvince.capital}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-text-2">Região</dt>
                  <dd className="font-medium">{sheetProvince.region}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-text-2">Slug</dt>
                  <dd className="font-mono text-xs">{sheetProvince.slug}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-text-2">Divisão 2024</dt>
                  <dd className="text-right text-xs font-medium">{sheetProvince.status}</dd>
                </div>
              </dl>

              <ProvinceSheetBody province={sheetProvince} />
            </>
          )}
        </SheetContent>
      </Sheet>
    </section>
  );
}
