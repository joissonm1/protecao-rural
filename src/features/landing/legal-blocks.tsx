import Link from "next/link";
import type { LegalBlock, LegalDocData, LegalText } from "@/lib/legal/docs";

/** Desenha os textos legais partilhados (src/lib/legal, decisão 132) com a marcação que a web sempre usou. */
export function LegalBlocks({ blocks }: { blocks: LegalBlock[] }) {
  return (
    <>
      {blocks.map((b, i) =>
        "p" in b ? (
          <p key={i}>
            <Inline text={b.p} />
          </p>
        ) : "ul" in b ? (
          <ul key={i}>
            {b.ul.map((t, j) => (
              <li key={j}>
                <Inline text={t} />
              </li>
            ))}
          </ul>
        ) : (
          <div key={i} className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-sm">
              <caption className="sr-only">{b.table.caption}</caption>
              <thead>
                <tr className="border-b border-border">
                  {b.table.head.map((h, j) => (
                    <th key={h} scope="col" className={j < b.table.head.length - 1 ? "py-2 pr-3 font-semibold" : "py-2 font-semibold"}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.table.rows.map((r) => (
                  <tr key={r[0]} className="border-b border-border align-top">
                    {r.map((c, j) => (
                      <td
                        key={j}
                        className={[j < r.length - 1 ? "py-2.5 pr-3" : "py-2.5", j === b.table.mono ? "font-mono text-[13px]" : ""].join(" ").trim()}
                      >
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ),
      )}
    </>
  );
}

function Inline({ text }: { text: LegalText }) {
  if (typeof text === "string") return <>{text}</>;
  return (
    <>
      {text.map((x, i) =>
        typeof x === "string" ? (
          <span key={i}>{x}</span>
        ) : "b" in x ? (
          <strong key={i}>{x.b}</strong>
        ) : x.href.startsWith("/") ? (
          <Link key={i} href={x.href} className="underline underline-offset-4">
            {x.a}
          </Link>
        ) : (
          <a key={i} href={x.href} className="underline underline-offset-4">
            {x.a}
          </a>
        ),
      )}
    </>
  );
}

/** Página legal completa a partir dos dados partilhados. */
export function legalSections(doc: LegalDocData) {
  return doc.sections.map((s) => ({ id: s.id, title: s.title, body: <LegalBlocks blocks={s.blocks} /> }));
}
