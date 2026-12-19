import { RuralBrand } from "./rural-brand";

/**
 * Marca «NOSSA SEGUROS · Protecção Rural» com o símbolo da NOSSA (decisão 156). `inverse` sobre o azul-marinho
 * (login, menu lateral).
 */
export function BrandMark({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  return (
    <div className={className}>
      <RuralBrand tone={inverse ? "onDark" : "onLight"} />
    </div>
  );
}
