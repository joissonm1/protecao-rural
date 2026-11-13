/** Chaves do TanStack Query, por recurso. Invalidar sempre pela raiz do recurso. */
export const qk = {
  me: ["me"] as const,
  dashboard: ["dashboard"] as const,
  products: { all: ["products"] as const, one: (id: string) => ["products", id] as const },
  policies: {
    all: ["policies"] as const,
    list: (f: object) => ["policies", "list", f] as const,
    one: (id: string) => ["policies", id] as const,
  },
  claims: {
    all: ["claims"] as const,
    list: (f: object) => ["claims", "list", f] as const,
    one: (id: string) => ["claims", id] as const,
  },
  payments: { all: ["payments"] as const, list: (f: object) => ["payments", "list", f] as const },
  sources: ["sources"] as const,
  sourceComparison: ["sources", "comparison"] as const,
  observations: (f: object) => ["observations", f] as const,
  audit: { all: ["audit"] as const, list: (f: object) => ["audit", "list", f] as const, verify: ["audit", "verify"] as const },
  exceptions: {
    all: ["exceptions"] as const,
    list: (f: object) => ["exceptions", "list", f] as const,
    one: (id: string) => ["exceptions", id] as const,
  },
  demo: { clock: ["demo", "clock"] as const, replay: ["demo", "replay"] as const },
};
