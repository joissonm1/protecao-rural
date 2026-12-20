import { usePrefs, setPref, type Prefs } from "@/lib/prefs";
import { pt, type Dict } from "./pt";
import { umb } from "./umb";

/**
 * Línguas da app (decisão 142): português (completo) e umbundu (Planalto e parte do Cuanza Sul). O oshikwanyama
 * (Cunene) saiu da lista com a viragem para o Cuanza Sul (decisão 174); quem o tinha escolhido vê o português.
 * As locais estão **por rever**: só têm as frases que conseguimos verificar; o resto cai para português, e
 * o ecrã mostra «Tradução por rever» até um falante validar. Os textos da API (frase simples e «Ver cálculo»)
 * continuam em português até o backend os traduzir.
 */
export type Lang = Prefs["language"];
export type MsgKey = keyof Dict;

export const LANGS: { id: Lang; label: string; native: string; reviewed: boolean }[] = [
  { id: "pt", label: "Português", native: "Português", reviewed: true },
  { id: "umb", label: "Umbundu", native: "Umbundu", reviewed: false },
];

// «kj» (oshikwanyama) fica no tipo só para quem o tinha guardado: sem dicionário, vê o português.
const dicts: Record<Lang, Partial<Dict>> = { pt, kj: {}, umb };

type Vars = Record<string, string | number>;

function fill(text: string, vars?: Vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}

export function translate(lang: Lang, key: MsgKey, vars?: Vars) {
  return fill(dicts[lang][key] ?? pt[key], vars);
}

/** `t("home.hello", { name })`. Muda logo que a língua muda nas preferências. */
export function useT() {
  const { language } = usePrefs();
  const lang: Lang = language === "umb" ? "umb" : "pt";
  const t = (key: MsgKey, vars?: Vars) => translate(lang, key, vars);
  /**
   * Duas línguas lado a lado (decisão 147): `main` na língua escolhida e `pt` com o português, só quando há
   * tradução local; sem tradução, `main` é o português e `pt` fica vazio (não se repete).
   */
  const bi = (key: MsgKey, vars?: Vars): { main: string; pt?: string } => {
    const local = lang !== "pt" ? dicts[lang][key] : undefined;
    return local ? { main: fill(local, vars), pt: fill(pt[key], vars) } : { main: fill(pt[key], vars) };
  };
  const reviewed = LANGS.find((l) => l.id === lang)?.reviewed ?? true;
  return { t, bi, lang, reviewed };
}

export const setLanguage = (lang: Lang) => setPref("language", lang);
