// As telas importam hooks só daqui. Nunca chamar fetch directamente.
export * from "./hooks/auth";
export * from "./hooks/admin";
export * from "./hooks/ops";
export * from "./hooks/demo";
export * from "./hooks/cliente";
export * from "./hooks/ussd";
export { ApiRequestError, downloadOfficialPdf } from "./client";
