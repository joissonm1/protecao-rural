import { StatusBadge } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { formatDate, formatInt } from "@/lib/format";
import type { ProductVersion } from "@/types";

/** Linha de apoio de cada versão: "Publicada 12/03/2019 · 1 248 apólices", "Substituída · 0 apólices". */
function detail(v: ProductVersion) {
  const policies = `${formatInt(v.policyCount)} ${v.policyCount === 1 ? "apólice" : "apólices"}`;
  if (v.status === "PUBLICADA") return `Publicada ${v.publishedAt ? formatDate(v.publishedAt) : ""} · ${policies}`;
  if (v.status === "SUBSTITUIDA") return `Substituída · ${policies}`;
  if (v.status === "ARQUIVADA") return `Arquivada · ${policies}`;
  return null;
}

/** "Versões" do G3: rascunho, versão em vigor e anteriores. */
export function VersionsCard({ versions }: { versions: ProductVersion[] }) {
  return (
    <Card className="flex flex-col gap-3 p-5" aria-labelledby="versions-title">
      <h2 id="versions-title" className="text-base font-bold">
        Versões
      </h2>
      <ol className="m-0 flex list-none flex-col gap-2.5 p-0 text-sm">
        {versions.map((v) => (
          <li key={v.version} className="flex items-center justify-between gap-2">
            <span>
              <strong>{v.version}</strong> · {v.status === "RASCUNHO" ? "rascunho" : v.label}
              {detail(v) ? (
                <>
                  <br />
                  <span className="tabular text-caption text-text-2">{detail(v)}</span>
                </>
              ) : null}
            </span>
            <StatusBadge kind="version" status={v.status} />
          </li>
        ))}
      </ol>
    </Card>
  );
}
