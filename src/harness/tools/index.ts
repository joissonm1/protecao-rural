import { createDashboardTool } from "./dashboard.tool";
import { createPoliciesTool } from "./policies.tool";
import { createClaimsTool } from "./claims.tool";
import { createPaymentsTool } from "./payments.tool";
import { createSourcesTool } from "./sources.tool";
import { createAgricultureTool } from "./agriculture.tool";

export function createInsuranceTools(token: string) {
  return {
    consultar_painel: createDashboardTool(token),
    pesquisar_apolices: createPoliciesTool(token),
    consultar_sinistros: createClaimsTool(token),
    consultar_pagamentos: createPaymentsTool(token),
    consultar_fontes_dados: createSourcesTool(token),
    consultar_dados_agricolas: createAgricultureTool(token),
  };
}
