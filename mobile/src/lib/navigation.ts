import type { Farm } from "@shared/types";
import { get, qk, queryClient } from "@/api";

/** Depois de entrar: sem lavra → C2; com lavra → Início. */
export async function homeAfterLogin(): Promise<"/lavra" | "/inicio"> {
  const farms = await queryClient.fetchQuery({ queryKey: qk.farms, queryFn: () => get<Farm[]>("/farms") });
  return farms.length ? "/inicio" : "/lavra";
}
