"use client";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

/** "Procurar" das listas (G4, sinistros): ícone à esquerda; escreve no URL 300 ms depois de parar de teclar. */
export function SearchField({
  id,
  value,
  placeholder,
  onSearch,
}: {
  id?: string;
  value: string;
  placeholder: string;
  onSearch: (q: string) => void;
}) {
  const [text, setText] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Reflecte mudanças vindas do URL (ex.: botão "Voltar").
  useEffect(() => setText(value), [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-3.5 left-3 size-[18px] text-text-2" aria-hidden />
      <Input
        id={id}
        type="text"
        value={text}
        placeholder={placeholder}
        className="pl-10"
        onChange={(e) => {
          const v = e.target.value;
          setText(v);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onSearch(v.trim()), 300);
        }}
      />
    </div>
  );
}
