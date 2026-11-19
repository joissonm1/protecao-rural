import { http, HttpResponse } from "msw";
import type { ApiError } from "@/types";
import { DEMO_MODE } from "@/lib/demo-mode";
import { API_BASE } from "@/lib/api/config";
import * as v3 from "./data-v3";

const url = (path: string) => `${API_BASE}${path}`;
const err = (status: number, body: ApiError) => HttpResponse.json(body, { status });

/**
 * Rotas da v0.3 (19/11): hierarquia de fontes, indicadores, segunda opinião, quadrantes, carteira em stress,
 * área agrícola e perfil do campo (GGPEN), catálogo e produto da demonstração.
 * Contrato: doc 10 §2.8. `/demo/product` só existe no mock (decisão 100).
 */
export const handlersV3 = [
  http.get(url("/admin/sources/hierarchy"), () => HttpResponse.json(v3.hierarchy)),

  http.get(url("/admin/indicators"), ({ request }) => {
    const policy = new URL(request.url).searchParams.get("policy_id");
    return policy ? HttpResponse.json(v3.indicatorsFor(policy)) : err(422, { code: "APOLICE_EM_FALTA", message: "Indique a apólice." });
  }),

  /** Sem `claim_id`, devolve todas as sinalizações; com ele, 0 ou 1. */
  http.get(url("/admin/second-opinion/flags"), ({ request }) => {
    const id = new URL(request.url).searchParams.get("claim_id");
    const all = Object.values(v3.secondOpinionFlags);
    return HttpResponse.json(id ? all.filter((f) => f.claimId === id) : all);
  }),

  http.get(url("/admin/quadrants"), () => HttpResponse.json(v3.quadrants)),
  http.get(url("/admin/portfolio/stress"), () => HttpResponse.json(v3.stress)),

  http.get(url("/admin/land-use"), ({ request }) => {
    const l = v3.landUseFor(new URL(request.url).searchParams.get("farm_id") ?? "");
    return l ? HttpResponse.json(l) : err(404, { code: "NAO_ENCONTRADO", message: "Lavra não encontrada." });
  }),
  http.get(url("/admin/farm-profile"), ({ request }) => {
    const f = v3.farmProfileFor(new URL(request.url).searchParams.get("farm_id") ?? "");
    return f ? HttpResponse.json(f) : err(404, { code: "NAO_ENCONTRADO", message: "Lavra não encontrada." });
  }),

  http.get(url("/catalog/products"), () => HttpResponse.json(v3.catalog)),

  /* Só mock, só com modo demonstração. */
  http.get(url("/demo/product"), () =>
    DEMO_MODE ? HttpResponse.json(v3.getDemoProduct()) : err(404, { code: "DEMO_DESLIGADO", message: "Modo de demonstração desligado neste ambiente." }),
  ),
  http.post(url("/demo/product"), async ({ request }) => {
    if (!DEMO_MODE) return err(404, { code: "DEMO_DESLIGADO", message: "Modo de demonstração desligado neste ambiente." });
    const { productId } = (await request.json()) as { productId: string };
    const p = v3.setDemoProduct(productId);
    return p ? HttpResponse.json(p) : err(404, { code: "PRODUTO_INEXISTENTE", message: "Produto não publicado." });
  }),
];
