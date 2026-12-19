"use client";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Check, LocateFixed, MapPinOff, Sprout } from "lucide-react";
import type { CoverageRegion } from "@/types";
import { useCoverageRegions, useCreateFarm, useFarms } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ClientPage, ErrorAlert, StateScreen, apiError, errorMessage, parseDecimal } from "../shared";
import type { Point } from "./lavra-map";
import { municipioOf } from "./region";
import { COVERAGE_TEXT, provinciaOf } from "@/lib/geo/coverage";

const LavraMap = dynamic(() => import("./lavra-map"), {
  ssr: false,
  loading: () => <div className="h-[280px] w-full animate-pulse bg-primary-tint md:h-[360px] md:rounded-card" />,
});

const fmtCoord = (v: number) => formatNumber(v, 2);
const toText = (v: number) => String(v).replace(".", ",");

/** C2: marcar a lavra no mapa (ou à mão) e a área. A cultura segue o produto da zona; a API decide a região (RN-02). */
export function LavraScreen() {
  const router = useRouter();
  const regionsQ = useCoverageRegions();
  // O schema gera `number[][]`; o contrato é [lat, lon][].
  const regions = { data: regionsQ.data as CoverageRegion[] | undefined };
  const farms = useFarms();
  const createFarm = useCreateFarm();
  const last = farms.data?.length ? [...farms.data].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] : null;

  const [point, setPoint] = useState<Point | null>(null);
  const [area, setArea] = useState<string>("");
  const [manual, setManual] = useState(false);
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [tilesFailed, setTilesFailed] = useState(false);
  const [geo, setGeo] = useState<{ busy: boolean; msg: string | null }>({ busy: false, msg: null });
  const [outside, setOutside] = useState(false);
  const [notify, setNotify] = useState(false);
  const [seeded, setSeeded] = useState(false);

  // Começa na lavra já registada (se houver).
  if (!seeded && farms.data) {
    setSeeded(true);
    if (last) {
      setPoint({ lat: last.lat, lon: last.lon });
      setLat(toText(last.lat));
      setLon(toText(last.lon));
      setArea(toText(last.areaHa));
    }
  }

  const choose = (p: Point) => {
    setPoint(p);
    setLat(toText(p.lat));
    setLon(toText(p.lon));
    createFarm.reset();
  };

  const municipio = useMemo(
    () => (point && regions.data ? municipioOf(regions.data, point.lat, point.lon) : null),
    [point, regions.data],
  );

  const onManual = (la: string, lo: string) => {
    setLat(la);
    setLon(lo);
    const a = parseDecimal(la);
    const b = parseDecimal(lo);
    setPoint(Number.isFinite(a) && Number.isFinite(b) ? { lat: a, lon: b } : null);
  };

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setGeo({ busy: false, msg: "Este aparelho não dá a localização. Toque no mapa ou escreva as coordenadas." });
      return;
    }
    setGeo({ busy: true, msg: null });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo({ busy: false, msg: null });
        choose({ lat: Math.round(pos.coords.latitude * 1e4) / 1e4, lon: Math.round(pos.coords.longitude * 1e4) / 1e4 });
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
    const areaHa = parseDecimal(area);
    const same = last && last.lat === point.lat && last.lon === point.lon && last.areaHa === areaHa;
    if (same) return router.push("/simular");
    createFarm.mutate(
      { lat: point.lat, lon: point.lon, areaHa, crop: "MASSANGO" },
      {
        onSuccess: () => router.push("/simular"),
        onError: (e) => apiError(e)?.code === "FORA_DA_REGIAO" && setOutside(true),
      },
    );
  };

  if (outside) {
    return (
      <ClientPage title="A minha lavra" aside={false}>
        <StateScreen
          icon={MapPinOff}
          tone="err"
          title="Região ainda não coberta"
          actions={
            <>
              <Button className="w-full" onClick={() => { setOutside(false); setNotify(false); createFarm.reset(); }}>
                Mudar o ponto no mapa
              </Button>
              <Button variant="tertiary" className="w-full" onClick={() => setNotify(true)} aria-pressed={notify}>
                Avisar-me quando houver
              </Button>
              <div aria-live="polite">{notify ? <Alert tone="ok">Pedido guardado. Avisamos por SMS quando o seguro chegar à sua zona.</Alert> : null}</div>
            </>
          }
        >
          <p>Por agora o seguro só cobre {COVERAGE_TEXT}. Pode guardar a lavra e avisamos quando chegar à sua zona.</p>
        </StateScreen>
      </ClientPage>
    );
  }

  const err = apiError(createFarm.error);
  const areaErr = err?.code === "AREA_INVALIDA" ? err.message : undefined;
  const coordErr = err && ["COORDENADAS_INVALIDAS", "DADOS_INVALIDOS"].includes(err.code) ? err.message : undefined;
  const otherErr = createFarm.error && !areaErr && !coordErr ? createFarm.error : null;
  const showManual = manual || tilesFailed;

  return (
    <ClientPage
      title="A minha lavra"
      back={last ? "/cliente" : undefined}
      aside={false}
      footer={
        <Button className="w-full" onClick={save} disabled={!point || createFarm.isPending}>
          {createFarm.isPending ? "A guardar…" : "Guardar lavra"}
        </Button>
      }
    >
      <div className="relative -mx-4 md:mx-0">
        {regions.data ? (
          <LavraMap regions={regions.data} value={point} onChange={choose} onTilesFailed={() => setTilesFailed(true)} />
        ) : (
          <div className="h-[280px] w-full animate-pulse bg-primary-tint md:h-[360px] md:rounded-card" />
        )}
        <Button variant="secondary" size="sm" onClick={locate} disabled={geo.busy} className="absolute right-3 bottom-3 z-[500] min-h-12 bg-surface">
          <LocateFixed aria-hidden />
          {geo.busy ? "A procurar…" : "Usar a minha localização"}
        </Button>
      </div>
      <div aria-live="polite" className="flex flex-col gap-3">
        {geo.msg ? <Alert tone="warn">{geo.msg}</Alert> : null}
        {tilesFailed ? <Alert tone="warn">O mapa não carregou. Escreva as coordenadas da lavra à mão.</Alert> : null}
        {point ? (
          municipio ? (
            <Alert tone="ok" className="py-2.5">
              <strong>Dentro da zona coberta.</strong> {municipio}, {provinciaOf(municipio)} ·{" "}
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
          <Alert tone="info">Toque no mapa para marcar a sua lavra, ou use a sua localização.</Alert>
        )}
      </div>
      {showManual ? (
        <fieldset className="m-0 grid grid-cols-2 gap-3 border-0 p-0">
          <legend className="mb-2 text-sm font-semibold">Coordenadas da lavra</legend>
          <Field id="lat" label="Latitude" error={coordErr}>
            <Input inputMode="decimal" className="tabular" value={lat} onChange={(e) => onManual(e.target.value, lon)} placeholder="-17,21" />
          </Field>
          <Field id="lon" label="Longitude">
            <Input inputMode="decimal" className="tabular" value={lon} onChange={(e) => onManual(lat, e.target.value)} placeholder="15,09" />
          </Field>
        </fieldset>
      ) : null}
      <div className="grid grid-cols-2 gap-3">
        <Field id="area" label="Área (ha)" error={areaErr}>
          <Input inputMode="decimal" className="tabular" value={area} onChange={(e) => setArea(e.target.value)} />
        </Field>
        <div className="flex flex-col">
          <span id="mun-l" className="mb-1.5 text-sm font-semibold">
            Município
          </span>
          <output aria-labelledby="mun-l" className="flex h-12 items-center rounded-control border border-border bg-surface-muted px-3.5">
            {municipio ?? "n/d"}
          </output>
        </div>
      </div>
      <div>
        <span className="mb-1.5 block text-sm font-semibold">Cultura</span>
        <div className="flex items-center gap-3 rounded-[24px] bg-surface-muted px-3.5 py-3">
          <Sprout className="size-5 text-secondary" aria-hidden />
          <div className="flex-1">
            <div className="font-semibold">Massango (milheto)</div>
            <div className="text-small text-text-2">Única cultura coberta nesta campanha</div>
          </div>
          <Check className="size-5 text-success" aria-hidden />
        </div>
      </div>
      {!tilesFailed ? (
        <Button variant="tertiary" size="sm" className="min-h-12 self-start px-0 hover:bg-transparent hover:underline" onClick={() => setManual((v) => !v)} aria-expanded={manual}>
          Escrever as coordenadas à mão
        </Button>
      ) : null}
      <div aria-live="assertive">{otherErr ? <ErrorAlert error={otherErr} /> : null}</div>
      {coordErr || areaErr ? <p className="sr-only" role="alert">{errorMessage(createFarm.error)}</p> : null}
    </ClientPage>
  );
}
