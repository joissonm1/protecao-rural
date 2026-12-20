"use client";
import { useSession } from "@/stores/session";
import { OWNERSHIP_CONFLICT_CODES, emptyOwnership, validateOwnership, type Ownership } from "@/lib/kyc/ownership";
import { OwnershipSection } from "./ownership-section";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  Check,
  Clock,
  LocateFixed,
  MapPin,
  MapPinOff,
  PenLine,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Sprout,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  areaText,
  outlineAreaHa,
  outlineCentre,
  scaleOutline,
} from "@/lib/geo/outline";
import type { CoverageRegion } from "@/types";
import {
  useCoverageRegions,
  useCreateFarm,
  useCrops,
  useFarms,
} from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  ClientPage,
  ErrorAlert,
  StateScreen,
  apiError,
  errorMessage,
  parseDecimal,
} from "../shared";
import type { Point } from "./lavra-map";
import { regionOf } from "./region";
import { COVERAGE_TEXT, SOON_TEXT } from "@/lib/geo/coverage";
import { cn } from "@/lib/utils";

const MapLegend = dynamic(
  () => import("./lavra-map").then((m) => m.MapLegend),
  { ssr: false },
);
const LavraMap = dynamic(() => import("./lavra-map"), {
  ssr: false,
  loading: () => (
    <div className="h-[280px] w-full animate-pulse bg-primary-tint md:h-[360px] md:rounded-card" />
  ),
});

const fmtCoord = (v: number) => formatNumber(v, 2);
const toText = (v: number) => String(v).replace(".", ",");

/**
 * C2: marcar a lavra no mapa (ou à mão), a área e a cultura (RN-02, RN-03, RN-06). As culturas são as que têm seguro
 * publicado na província do ponto; a API decide a região e a estação de referência (decisão 174).
 */
export function LavraScreen() {
  const router = useRouter();
  const regionsQ = useCoverageRegions();
  // O schema gera `number[][]`; o contrato é [lat, lon][].
  const regions = { data: regionsQ.data as CoverageRegion[] | undefined };
  const farms = useFarms();
  const createFarm = useCreateFarm();
  // Decisão 202: propriedade da terra (KYC simulado). O nome da conta serve para ver se o documento é do próprio.
  const accountName = useSession((s) => s.farmer?.name ?? s.user?.name ?? "");
  const [ownership, setOwnership] = useState<Ownership>(() => emptyOwnership(accountName));
  const [triedSave, setTriedSave] = useState(false);
  // A sessão pode chegar depois do primeiro desenho: o nome do titular segue o nome da conta enquanto estiver vazio.
  useEffect(() => {
    if (accountName) setOwnership((o) => (o.relation === "DONO" && !o.holderName ? { ...o, holderName: accountName } : o));
  }, [accountName]);
  const ownershipErrors = triedSave ? validateOwnership(ownership) : {};
  const last = farms.data?.length
    ? [...farms.data].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
    : null;

  const [point, setPoint] = useState<Point | null>(null);
  const [area, setArea] = useState<string>("");
  const [manual, setManual] = useState(false);
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [tilesFailed, setTilesFailed] = useState(false);
  const [geo, setGeo] = useState<{ busy: boolean; msg: string | null }>({
    busy: false,
    msg: null,
  });
  const [outside, setOutside] = useState<null | "FORA" | "EM_BREVE">(null);
  const [crop, setCrop] = useState<string | null>(null);
  const [notify, setNotify] = useState(false);
  const [seeded, setSeeded] = useState(false);
  // Decisão 186: desenhar o contorno da lavra (cantos unidos numa área) em vez de um só ponto.
  const [drawing, setDrawing] = useState(false);
  const [outline, setOutline] = useState<Point[]>([]);
  const [expanded, setExpanded] = useState(false);

  // Começa na lavra já registada (se houver).
  if (!seeded && farms.data) {
    setSeeded(true);
    if (last) {
      setPoint({ lat: last.lat, lon: last.lon });
      if (last.outline) setOutline(last.outline);
      setLat(toText(last.lat));
      setLon(toText(last.lon));
      setArea(toText(last.areaHa));
      setCrop(last.crop || null);
    }
  }

  const choose = (p: Point) => {
    setPoint(p);
    setLat(toText(p.lat));
    setLon(toText(p.lon));
    createFarm.reset();
  };

  const region = useMemo(
    () =>
      point && regions.data
        ? regionOf(regions.data, point.lat, point.lon)
        : null,
    [point, regions.data],
  );
  const active = region?.status === "ACTIVA" ? region : null;
  const municipio = active?.municipio ?? null;
  const crops = useCrops(active?.provincia ?? null);
  const options = active ? (crops.data ?? []) : [];
  const norm = (t: string) =>
    t
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const chosen =
    options.find((o) => crop && norm(o.crop) === norm(crop)) ?? null;

  // Um ponto novo (toque ou arrasto fora do modo de desenho) apaga o contorno, que deixaria de bater certo.
  const pickPoint = (p: Point) => {
    setOutline([]);
    choose(p);
  };

  const changeOutline = (pts: Point[]) => {
    setOutline(pts);
    const c = outlineCentre(pts);
    if (c) choose(c);
    if (pts.length >= 3) setArea(areaText(outlineAreaHa(pts)));
  };

  const onManual = (la: string, lo: string) => {
    setLat(la);
    setLon(lo);
    const a = parseDecimal(la);
    const b = parseDecimal(lo);
    setPoint(
      Number.isFinite(a) && Number.isFinite(b) ? { lat: a, lon: b } : null,
    );
  };

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setGeo({
        busy: false,
        msg: "Este aparelho não dá a localização. Toque no mapa ou escreva as coordenadas.",
      });
      return;
    }
    setGeo({ busy: true, msg: null });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo({ busy: false, msg: null });
        pickPoint({
          lat: Math.round(pos.coords.latitude * 1e5) / 1e5,
          lon: Math.round(pos.coords.longitude * 1e5) / 1e5,
        });
      },
      (e) =>
        setGeo({
          busy: false,
          msg:
            e.code === e.PERMISSION_DENIED
              ? "Não deu autorização para usar a localização. Toque no mapa ou escreva as coordenadas."
              : "Não foi possível saber a localização. Toque no mapa ou escreva as coordenadas.",
        }),
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  };

  const save = () => {
    if (!point) return;
    if (region?.status === "EM_BREVE") return setOutside("EM_BREVE");
    const areaHa = parseDecimal(area);
    const cropValue = chosen?.crop ?? options[0]?.crop ?? crop ?? "";
    const same =
      last &&
      last.lat === point.lat &&
      last.lon === point.lon &&
      last.areaHa === areaHa &&
      norm(last.crop) === norm(cropValue);
    if (same) return router.push("/simular");
    setTriedSave(true);
    if (Object.keys(validateOwnership(ownership)).length) {
      document.getElementById("terra")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    createFarm.mutate(
      {
        lat: point.lat,
        lon: point.lon,
        areaHa,
        crop: cropValue,
        ...(outline.length >= 3 ? { outline } : {}),
        ownership,
      },
      {
        onSuccess: () => router.push("/simular"),
        onError: (e) => {
          const code = apiError(e)?.code;
          if (code === "FORA_DA_REGIAO") setOutside("FORA");
          if (code === "EM_BREVE") setOutside("EM_BREVE");
        },
      },
    );
  };

  if (outside) {
    return (
      <ClientPage title="A minha lavra" aside={false}>
        <StateScreen
          icon={outside === "EM_BREVE" ? Clock : MapPinOff}
          tone={outside === "EM_BREVE" ? "warn" : "err"}
          title={
            outside === "EM_BREVE"
              ? "Em breve na sua zona"
              : "Região ainda não coberta"
          }
          actions={
            <>
              <Button
                className="w-full"
                onClick={() => {
                  setOutside(null);
                  setNotify(false);
                  createFarm.reset();
                }}
              >
                Mudar o ponto no mapa
              </Button>
              <Button
                variant="tertiary"
                className="w-full"
                onClick={() => setNotify(true)}
                aria-pressed={notify}
              >
                Avisar-me quando houver
              </Button>
              <div aria-live="polite">
                {notify ? (
                  <Alert tone="ok">
                    Pedido guardado. Avisamos por SMS quando o seguro chegar à
                    sua zona.
                  </Alert>
                ) : null}
              </div>
            </>
          }
        >
          {outside === "EM_BREVE" ? (
            <p>
              {SOON_TEXT}. Ainda não pode contratar aqui. Avisamos por SMS
              quando abrir.
            </p>
          ) : (
            <p>
              Por agora o seguro só cobre {COVERAGE_TEXT}. Pode guardar a lavra
              e avisamos quando chegar à sua zona.
            </p>
          )}
        </StateScreen>
      </ClientPage>
    );
  }

  const err = apiError(createFarm.error);
  const areaErr = err?.code === "AREA_INVALIDA" ? err.message : undefined;
  const coordErr =
    err && ["COORDENADAS_INVALIDAS", "DADOS_INVALIDOS"].includes(err.code)
      ? err.message
      : undefined;
  const otherErr =
    createFarm.error && !areaErr && !coordErr ? createFarm.error : null;
  const showManual = manual || tilesFailed;

  return (
    <ClientPage
      title="A minha lavra"
      back={last ? "/cliente" : undefined}
      aside={false}
      footer={
        <Button
          className="w-full"
          onClick={save}
          disabled={
            !point ||
            createFarm.isPending ||
            (Boolean(active) && options.length === 0)
          }
        >
          {createFarm.isPending ? "A guardar…" : "Guardar lavra"}
        </Button>
      }
    >
      {/* Decisão 188: o mapa abre em ecrã inteiro (portal no body: o ecrã tem um contexto de empilhamento próprio). */}
      {expanded && typeof document !== "undefined" ? (
        createPortal(
          <div
            className="fixed inset-0 flex flex-col bg-surface"
            style={{ zIndex: 3000 }}
            role="dialog"
            aria-modal="true"
            aria-label="Mapa da lavra em ecrã inteiro"
            onKeyDown={(e) => e.key === "Escape" && setExpanded(false)}
          >
            <div
              className={cn(
                "relative",
                expanded ? "min-h-0 flex-1" : "-mx-4 md:mx-0",
              )}
            >
              {regions.data ? (
                <LavraMap
                  regions={regions.data}
                  value={point}
                  onChange={pickPoint}
                  onTilesFailed={() => setTilesFailed(true)}
                  drawing={drawing}
                  outline={outline}
                  onOutlineChange={changeOutline}
                  expanded={expanded}
                />
              ) : (
                <div className="h-[280px] w-full animate-pulse bg-primary-tint md:h-[360px] md:rounded-card" />
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setExpanded((v) => !v)}
                className="absolute top-3 right-3 z-[500] min-h-12 bg-surface"
              >
                {expanded ? (
                  <Minimize2 aria-hidden />
                ) : (
                  <Maximize2 aria-hidden />
                )}
                {expanded ? "Fechar" : "Ecrã inteiro"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={locate}
                disabled={geo.busy}
                className="absolute right-3 bottom-3 z-[500] min-h-12 bg-surface"
              >
                <LocateFixed aria-hidden />
                {geo.busy ? "A procurar…" : "Usar a minha localização"}
              </Button>
            </div>
            <div
              className={cn(
                "flex flex-col gap-2",
                expanded &&
                  "px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]",
              )}
            >
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Como marcar a lavra"
              >
                <Button
                  size="sm"
                  className="min-h-12"
                  variant={drawing ? "secondary" : "primary"}
                  aria-pressed={!drawing}
                  onClick={() => setDrawing(false)}
                >
                  <MapPin aria-hidden /> Um ponto
                </Button>
                <Button
                  size="sm"
                  className="min-h-12"
                  variant={drawing ? "primary" : "secondary"}
                  aria-pressed={drawing}
                  onClick={() => setDrawing(true)}
                >
                  <PenLine aria-hidden /> Desenhar a lavra
                </Button>
              </div>
              {outline.length ? (
                <div
                  className="flex flex-wrap items-center gap-1"
                  role="group"
                  aria-label="Acertar a área"
                >
                  {outline.length >= 3 ? (
                    <>
                      <Button
                        size="sm"
                        className="min-h-12"
                        variant="tertiary"
                        onClick={() =>
                          changeOutline(scaleOutline(outline, 0.9))
                        }
                      >
                        <Minus aria-hidden /> Diminuir
                      </Button>
                      <Button
                        size="sm"
                        className="min-h-12"
                        variant="tertiary"
                        onClick={() =>
                          changeOutline(scaleOutline(outline, 1.1))
                        }
                      >
                        <Plus aria-hidden /> Aumentar
                      </Button>
                    </>
                  ) : null}
                  <Button
                    size="sm"
                    className="min-h-12"
                    variant="tertiary"
                    onClick={() => changeOutline(outline.slice(0, -1))}
                  >
                    <Undo2 aria-hidden /> Desfazer
                  </Button>
                  <Button
                    size="sm"
                    className="min-h-12"
                    variant="tertiary"
                    onClick={() => setOutline([])}
                  >
                    <Trash2 aria-hidden /> Limpar
                  </Button>
                </div>
              ) : null}
              {drawing || outline.length >= 3 ? (
                <p className="text-small text-text-2" aria-live="polite">
                  {outline.length < 3
                    ? `Toque em cada canto da lavra, à volta. ${outline.length ? `${outline.length} de pelo menos 3 cantos.` : ""}`
                    : outlineAreaHa(outline) > 5
                      ? `Área desenhada: ${areaText(outlineAreaHa(outline))} ha. O seguro aceita lavras até 5 ha: use Diminuir ou arraste os cantos.`
                      : `Área desenhada: ${areaText(outlineAreaHa(outline))} ha. Arraste os cantos ou use Aumentar e Diminuir para acertar.`}
                </p>
              ) : null}
              {expanded ? (
                <Button className="w-full" onClick={() => setExpanded(false)}>
                  <Check aria-hidden /> Pronto
                </Button>
              ) : null}
            </div>
          </div>,
          document.body,
        )
      ) : (
        <>
          <div
            className={cn(
              "relative",
              expanded ? "min-h-0 flex-1" : "-mx-4 md:mx-0",
            )}
          >
            {regions.data ? (
              <LavraMap
                regions={regions.data}
                value={point}
                onChange={pickPoint}
                onTilesFailed={() => setTilesFailed(true)}
                drawing={drawing}
                outline={outline}
                onOutlineChange={changeOutline}
                expanded={expanded}
              />
            ) : (
              <div className="h-[280px] w-full animate-pulse bg-primary-tint md:h-[360px] md:rounded-card" />
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setExpanded((v) => !v)}
              className="absolute top-3 right-3 z-[500] min-h-12 bg-surface"
            >
              {expanded ? <Minimize2 aria-hidden /> : <Maximize2 aria-hidden />}
              {expanded ? "Fechar" : "Ecrã inteiro"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={locate}
              disabled={geo.busy}
              className="absolute right-3 bottom-3 z-[500] min-h-12 bg-surface"
            >
              <LocateFixed aria-hidden />
              {geo.busy ? "A procurar…" : "Usar a minha localização"}
            </Button>
          </div>
          <div
            className={cn(
              "flex flex-col gap-2",
              expanded &&
                "px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]",
            )}
          >
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Como marcar a lavra"
            >
              <Button
                size="sm"
                className="min-h-12"
                variant={drawing ? "secondary" : "primary"}
                aria-pressed={!drawing}
                onClick={() => setDrawing(false)}
              >
                <MapPin aria-hidden /> Um ponto
              </Button>
              <Button
                size="sm"
                className="min-h-12"
                variant={drawing ? "primary" : "secondary"}
                aria-pressed={drawing}
                onClick={() => setDrawing(true)}
              >
                <PenLine aria-hidden /> Desenhar a lavra
              </Button>
            </div>
            {outline.length ? (
              <div
                className="flex flex-wrap items-center gap-1"
                role="group"
                aria-label="Acertar a área"
              >
                {outline.length >= 3 ? (
                  <>
                    <Button
                      size="sm"
                      className="min-h-12"
                      variant="tertiary"
                      onClick={() => changeOutline(scaleOutline(outline, 0.9))}
                    >
                      <Minus aria-hidden /> Diminuir
                    </Button>
                    <Button
                      size="sm"
                      className="min-h-12"
                      variant="tertiary"
                      onClick={() => changeOutline(scaleOutline(outline, 1.1))}
                    >
                      <Plus aria-hidden /> Aumentar
                    </Button>
                  </>
                ) : null}
                <Button
                  size="sm"
                  className="min-h-12"
                  variant="tertiary"
                  onClick={() => changeOutline(outline.slice(0, -1))}
                >
                  <Undo2 aria-hidden /> Desfazer
                </Button>
                <Button
                  size="sm"
                  className="min-h-12"
                  variant="tertiary"
                  onClick={() => setOutline([])}
                >
                  <Trash2 aria-hidden /> Limpar
                </Button>
              </div>
            ) : null}
            {drawing || outline.length >= 3 ? (
              <p className="text-small text-text-2" aria-live="polite">
                {outline.length < 3
                  ? `Toque em cada canto da lavra, à volta. ${outline.length ? `${outline.length} de pelo menos 3 cantos.` : ""}`
                  : outlineAreaHa(outline) > 5
                    ? `Área desenhada: ${areaText(outlineAreaHa(outline))} ha. O seguro aceita lavras até 5 ha: use Diminuir ou arraste os cantos.`
                    : `Área desenhada: ${areaText(outlineAreaHa(outline))} ha. Arraste os cantos ou use Aumentar e Diminuir para acertar.`}
              </p>
            ) : null}
            {expanded ? (
              <Button className="w-full" onClick={() => setExpanded(false)}>
                <Check aria-hidden /> Pronto
              </Button>
            ) : null}
          </div>
        </>
      )}
      <MapLegend />
      <div aria-live="polite" className="flex flex-col gap-3">
        {geo.msg ? <Alert tone="warn">{geo.msg}</Alert> : null}
        {tilesFailed ? (
          <Alert tone="warn">
            O mapa não carregou. Escreva as coordenadas da lavra à mão.
          </Alert>
        ) : null}
        {point ? (
          active ? (
            <Alert tone="ok" className="py-2.5">
              <strong>Dentro da zona coberta.</strong> {active.municipio},{" "}
              {active.provincia} ·{" "}
              <span className="tabular">
                {fmtCoord(point.lat)} · {fmtCoord(point.lon)}
              </span>
              {active.referencePoint ? (
                <span className="block text-small">
                  A chuva da sua lavra conta pela estação{" "}
                  {active.referencePoint}.
                </span>
              ) : null}
            </Alert>
          ) : region?.status === "EM_BREVE" ? (
            <Alert tone="warn" className="py-2.5">
              <strong>Em breve.</strong> {SOON_TEXT}.{" "}
              <span className="tabular">
                {fmtCoord(point.lat)} · {fmtCoord(point.lon)}
              </span>
            </Alert>
          ) : (
            <Alert tone="err" className="py-2.5">
              <strong>Região ainda não coberta.</strong>{" "}
              <span className="tabular">
                {fmtCoord(point.lat)} · {fmtCoord(point.lon)}
              </span>
            </Alert>
          )
        ) : (
          <Alert tone="info">
            Toque no mapa para marcar a sua lavra, ou use a sua localização.
          </Alert>
        )}
      </div>
      {showManual ? (
        <fieldset className="m-0 grid grid-cols-2 gap-3 border-0 p-0">
          <legend className="mb-2 text-sm font-semibold">
            Coordenadas da lavra
          </legend>
          <Field id="lat" label="Latitude" error={coordErr}>
            <Input
              inputMode="decimal"
              className="tabular"
              value={lat}
              onChange={(e) => onManual(e.target.value, lon)}
              placeholder="-11,28"
            />
          </Field>
          <Field id="lon" label="Longitude">
            <Input
              inputMode="decimal"
              className="tabular"
              value={lon}
              onChange={(e) => onManual(lat, e.target.value)}
              placeholder="15,00"
            />
          </Field>
        </fieldset>
      ) : null}
      <div className="grid grid-cols-2 gap-3">
        <Field id="area" label="Área (ha)" error={areaErr}>
          <Input
            inputMode="decimal"
            className="tabular"
            value={area}
            onChange={(e) => setArea(e.target.value)}
          />
        </Field>
        <div className="flex flex-col">
          <span id="mun-l" className="mb-1.5 text-sm font-semibold">
            Município
          </span>
          <output
            aria-labelledby="mun-l"
            className="flex h-12 items-center rounded-control border border-border bg-surface-muted px-3.5"
          >
            {municipio ?? "n/d"}
          </output>
        </div>
      </div>
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-1.5 block text-sm font-semibold">Cultura</legend>
        {!active ? (
          <p className="rounded-[24px] bg-surface-muted px-3.5 py-3 text-sm text-text-2">
            Marque a lavra no mapa para ver as culturas com seguro na sua zona.
          </p>
        ) : crops.isLoading ? (
          <div className="h-14 animate-pulse rounded-[24px] bg-surface-muted" />
        ) : options.length === 0 ? (
          <Alert tone="warn">
            Ainda não há um seguro publicado para a sua zona.
          </Alert>
        ) : (
          <div
            className="flex flex-col gap-2"
            role="radiogroup"
            aria-label="Cultura"
          >
            {options.map((o) => {
              const on = (chosen ?? options[0])?.crop === o.crop;
              return (
                <label
                  key={o.crop}
                  className={cn(
                    "flex min-h-14 cursor-pointer items-center gap-3 rounded-[24px] border px-3.5 py-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
                    on
                      ? "border-primary bg-primary-tint"
                      : "border-border bg-surface",
                  )}
                >
                  <input
                    type="radio"
                    name="cultura"
                    value={o.crop}
                    checked={on}
                    onChange={() => setCrop(o.crop)}
                    className="sr-only"
                  />
                  <Sprout className="size-5 text-secondary" aria-hidden />
                  <span className="flex-1">
                    <span className="block font-semibold">{o.label}</span>
                    <span className="block text-small text-text-2">
                      {o.products.length > 1
                        ? `${o.products.length} épocas: escolha na simulação`
                        : (o.products[0]?.windowLabel ?? "")}
                    </span>
                  </span>
                  {on ? (
                    <Check
                      className="size-5 text-success"
                      aria-label="Escolhida"
                    />
                  ) : null}
                </label>
              );
            })}
          </div>
        )}
      </fieldset>
      {!tilesFailed ? (
        <Button
          variant="tertiary"
          size="sm"
          className="min-h-12 self-start px-0 hover:bg-transparent hover:underline"
          onClick={() => setManual((v) => !v)}
          aria-expanded={manual}
        >
          Escrever as coordenadas à mão
        </Button>
      ) : null}
      <div id="terra" className="scroll-mt-20">
        <OwnershipSection value={ownership} onChange={setOwnership} errors={ownershipErrors} accountName={accountName} />
      </div>
      <div aria-live="assertive">
        {err && OWNERSHIP_CONFLICT_CODES.includes(err.code) ? (
          <Alert tone="err">
            <strong>Esta terra já está registada por outra pessoa.</strong> {err.message}
          </Alert>
        ) : otherErr ? (
          <ErrorAlert error={otherErr} />
        ) : null}
      </div>
      {coordErr || areaErr ? (
        <p className="sr-only" role="alert">
          {errorMessage(createFarm.error)}
        </p>
      ) : null}
    </ClientPage>
  );
}
