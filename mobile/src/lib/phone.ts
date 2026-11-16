/** Telefone angolano: 9 algarismos depois de +244, começa por 9 (contrato: RegisterRequest.phone). */
export const onlyDigits = (s: string) => s.replace(/\D/g, "");

export function isValidAoPhone(digits: string): boolean {
  return /^9\d{8}$/.test(digits);
}

/** "923456123" → "923 456 123" */
export function formatAoPhone(digits: string): string {
  return onlyDigits(digits).slice(0, 9).replace(/(\d{3})(?=\d)/g, "$1 ");
}
