import qrcode from "qrcode-generator";

/** Matriz do QR (true = módulo escuro) para o certificado (decisão 166). Cópia da web (src/lib/pdf/qr.ts): a app não pode importar pacotes a partir de ../src. */
export function qrMatrix(text: string): boolean[][] {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => qr.isDark(y, x)));
}
