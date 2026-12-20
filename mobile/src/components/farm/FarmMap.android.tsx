import { useCallback, useEffect, useMemo, useRef, type ComponentType, type Ref } from "react";
import { Linking, View } from "react-native";
import { WebView as WebViewBase } from "react-native-webview";
import type { AndroidWebViewProps, WebViewMessageEvent } from "react-native-webview/lib/WebViewTypes";
import { colors } from "@/theme";
import type { FarmMapProps } from "./FarmMap";
import { LEAFLET_CSS, LEAFLET_JS } from "./leaflet-inline";

/**
 * Mapa da lavra (C2) no Android (decisão 140): Leaflet numa WebView, com mosaicos OpenStreetMap.
 * Substitui o MapView do react-native-maps (decisão 96), que depende do SDK do Google Maps: com a chave
 * fictícia a Google não desenhava nada (nem os mosaicos OSM por cima) e o mapa ficava em branco.
 * Assim também funciona em telemóveis sem Google Play. O Leaflet vai dentro da app (leaflet-inline.ts),
 * sem CDN. iOS continua com o Apple Maps (FarmMap.tsx); a web com FarmMap.web.tsx.
 *
 * Zonas cobertas a verde (as em breve a cinzento), pino arrastável, tocar no mapa move o pino.
 */

// Os tipos de react-native-webview 14 juntam as props de iOS, Android e Windows numa interseção que, com o
// @types/react 19, dá `never`. Aqui só corre no Android: usamos as props do Android (WebView.android.d.ts).
type WebViewHandle = { injectJavaScript: (script: string) => void };
const WebView = WebViewBase as unknown as ComponentType<AndroidWebViewProps & { ref?: Ref<WebViewHandle> }>;

// Origem da página: dá aos pedidos de mosaicos um Referer válido (política de uso da OSM).
const BASE_URL = "https://protecao-rural-lilac.vercel.app/";

type MapState = { regions: FarmMapProps["regions"]; point: FarmMapProps["point"] };

function buildHtml(center: { lat: number; lon: number }) {
  const cfg = JSON.stringify({ center: [center.lat, center.lon], green: colors.secondary, muted: colors.text2, pin: colors.primary, bg: colors.bg, surface: colors.surface, info: colors.info, text: colors.text, deep: colors.primaryDeep });
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>${LEAFLET_CSS}
html,body,#m{margin:0;padding:0;width:100%;height:100%;background:var(--bg)}
.pin{width:22px;height:22px;border-radius:50%;background:var(--pin);border:3px solid var(--surface);box-shadow:0 1px 4px rgba(0,0,0,.4);box-sizing:border-box}
.leaflet-control-attribution{font:11px/1.4 sans-serif}
.st{position:absolute;transform:translate(-7px,-7px);display:flex;align-items:center;gap:5px;white-space:nowrap;pointer-events:none}
.st i{width:14px;height:14px;border-radius:50%;background:var(--info);border:2.5px solid #fff;box-shadow:0 1px 4px rgba(12,31,58,.35);box-sizing:border-box}
.st b{display:none;font:600 11px/1.2 sans-serif;color:var(--text);background:rgba(255,255,255,.92);padding:2px 6px;border-radius:6px}
.zoomed .st b{display:inline}
.pv{position:absolute;transform:translate(-50%,-100%);white-space:nowrap;pointer-events:none;font:700 11px/1 sans-serif;letter-spacing:.08em;color:var(--deep);text-shadow:0 0 3px #fff,0 0 3px #fff}
</style></head><body><div id="m"></div>
<script>${LEAFLET_JS}</script>
<script>
(function(){
  var cfg=${cfg};
  document.documentElement.style.setProperty('--pin',cfg.pin);
  document.documentElement.style.setProperty('--bg',cfg.bg);
  document.documentElement.style.setProperty('--surface',cfg.surface);
  document.documentElement.style.setProperty('--info',cfg.info);
  document.documentElement.style.setProperty('--text',cfg.text);
  document.documentElement.style.setProperty('--deep',cfg.deep);
  var esc=function(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  var send=function(o){window.ReactNativeWebView.postMessage(JSON.stringify(o));};
  var map=L.map('m',{zoomControl:true}).setView(cfg.center,7);
  map.attributionControl.setPrefix(false);
  map.attributionControl.setPosition('topright'); // em baixo fica tapado pelo painel do ecrã
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  var regions=L.layerGroup().addTo(map), marker=null;
  map.on('click',function(e){send({type:'press',lat:e.latlng.lat,lon:e.latlng.lng});});
  var zoom=function(){document.getElementById('m').classList.toggle('zoomed',map.getZoom()>=9);};
  map.on('zoomend',zoom); zoom();
  window.__setState=function(s){
    regions.clearLayers();
    (s.regions||[]).forEach(function(r){
      var soon=r.status==='EM_BREVE';
      L.polygon(r.polygon,{color:soon?cfg.muted:cfg.green,weight:2,dashArray:'6 5',fillColor:soon?cfg.muted:cfg.green,fillOpacity:soon?0.06:0.15,interactive:false}).addTo(regions);
      if(r.referencePoint&&!soon){
        var la=0,lo=0; r.polygon.forEach(function(p){la+=p[0];lo+=p[1];});
        L.marker([la/r.polygon.length,lo/r.polygon.length],{interactive:false,keyboard:false,
          icon:L.divIcon({className:'',html:'<span class="st"><i></i><b>'+esc(r.referencePoint)+'</b></span>',iconSize:[0,0]})}).addTo(regions);
      }
    });
    var pv={};
    (s.regions||[]).forEach(function(r){(pv[r.provincia]=pv[r.provincia]||[]).push.apply(pv[r.provincia],r.polygon);});
    Object.keys(pv).forEach(function(k){
      var pts=pv[k],top=-90,lo=0; pts.forEach(function(p){if(p[0]>top)top=p[0];lo+=p[1];});
      L.marker([top+0.08,lo/pts.length],{interactive:false,keyboard:false,
        icon:L.divIcon({className:'',html:'<span class="pv">'+esc(k.toUpperCase())+'</span>',iconSize:[0,0]})}).addTo(regions);
    });
    if(!s.point){ if(marker){marker.remove();marker=null;} return; }
    var ll=[s.point.lat,s.point.lon];
    if(!marker){
      marker=L.marker(ll,{draggable:true,title:'A minha lavra',
        icon:L.divIcon({className:'',html:'<div class="pin"></div>',iconSize:[22,22],iconAnchor:[11,11]})}).addTo(map);
      marker.on('dragend',function(){var p=marker.getLatLng();send({type:'press',lat:p.lat,lon:p.lng});});
    } else marker.setLatLng(ll);
  };
  send({type:'ready'});
})();
</script></body></html>`;
}

export function FarmMap({ regions, point, center, onChange, height }: FarmMapProps) {
  const web = useRef<WebViewHandle>(null);
  const ready = useRef(false);
  const state = useRef<MapState>({ regions, point });

  // Só o centro recria a página; regiões e pino vão por injectJavaScript, sem recarregar o mapa.
  const html = useMemo(() => buildHtml(center), [center.lat, center.lon]); // eslint-disable-line react-hooks/exhaustive-deps

  const push = useCallback(() => {
    if (!ready.current) return;
    web.current?.injectJavaScript(`window.__setState(${JSON.stringify(state.current)});true;`);
  }, []);

  useEffect(() => {
    state.current = { regions, point };
    push();
  }, [regions, point, push]);

  const onMessage = (e: WebViewMessageEvent) => {
    let msg: { type?: string; lat?: number; lon?: number };
    try {
      msg = JSON.parse(e.nativeEvent.data);
    } catch {
      return;
    }
    if (msg.type === "ready") {
      ready.current = true;
      push();
    } else if (msg.type === "press" && typeof msg.lat === "number" && typeof msg.lon === "number") {
      onChange({ lat: msg.lat, lon: msg.lon });
    }
  };

  return (
    <View
      style={{ height }}
      accessibilityLabel="Mapa da lavra. Toque no mapa para marcar a lavra, ou escreva as coordenadas à mão."
    >
      <WebView
        ref={web}
        source={{ html, baseUrl: BASE_URL }}
        originWhitelist={["*"]}
        onMessage={onMessage}
        onLoadStart={() => {
          ready.current = false;
        }}
        // Links (atribuição da OSM) abrem no navegador, não dentro do mapa.
        onShouldStartLoadWithRequest={(req) => {
          if (req.url === BASE_URL || req.url.startsWith("about:") || req.url.startsWith("data:")) return true;
          void Linking.openURL(req.url);
          return false;
        }}
        nestedScrollEnabled
        overScrollMode="never"
        setBuiltInZoomControls={false}
        javaScriptEnabled
        domStorageEnabled={false}
        style={{ backgroundColor: colors.bg }}
      />
    </View>
  );
}
