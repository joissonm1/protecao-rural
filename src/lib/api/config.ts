/** Base da API. Com MSW, os handlers respondem neste mesmo prefixo. */
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

/** MSW só em desenvolvimento e só se NEXT_PUBLIC_API_MOCKING=enabled. */
export const MOCKING_ENABLED =
  process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_API_MOCKING === "enabled";
