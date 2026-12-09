/** Telefone angolano: 9 algarismos depois de +244, começa por 9 (contrato: RegisterRequest.phone). */
export const onlyDigits = (s: string) => s.replace(/\D/g, "");

/**
 * Texto escrito ou colado → os 9 algarismos angolanos. O preenchimento automático do iOS e do Android
 * mete o indicativo ("+244 923 456 123", "00244…"); sem isto a app ficava com "244923456".
 */
export function normalizeAoPhone(text: string): string {
  let d = onlyDigits(text);
  if (d.startsWith("00244")) d = d.slice(5);
  else if (d.startsWith("244") && d.length > 9) d = d.slice(3);
  return d.slice(0, 9);
}

export function isValidAoPhone(digits: string): boolean {
  return /^9\d{8}$/.test(digits);
}

/** "923456123" → "923 456 123" */
export function formatAoPhone(digits: string): string {
  return onlyDigits(digits).slice(0, 9).replace(/(\d{3})(?=\d)/g, "$1 ");
}
