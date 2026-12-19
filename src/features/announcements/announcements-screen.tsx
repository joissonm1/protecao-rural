"use client";
import { useState } from "react";
import { CheckCircle2, CircleOff, Megaphone, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { ApiRequestError, useAdminAnnouncements, useDeleteAnnouncement, useSaveAnnouncement } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { ANNOUNCEMENT_IMAGE_KEYS, type AdminAnnouncement, type AnnouncementImageKey, type AnnouncementInput } from "@/types/cliente";

/** Imagens que já vêm com a app e o site (sem uploads). As duas fotografias são as da landing. */
const IMAGES: Record<AnnouncementImageKey, { label: string; photo?: string }> = {
  campo: { label: "Fotografia: espiga de massango", photo: "/landing/massango.jpg" },
  agricultora: { label: "Fotografia: lavra com agricultoras de costas", photo: "/landing/lavoura.jpg" },
  chuva: { label: "Ícone: chuva" },
  lavras: { label: "Ícone: lavras" },
  pagamentos: { label: "Ícone: pagamentos" },
  apolice: { label: "Ícone: apólice" },
  avisos: { label: "Ícone: avisos" },
  ussd: { label: "Ícone: USSD" },
  conversa: { label: "Ícone: conversa" },
  simular: { label: "Ícone: simular" },
};

const EMPTY: AnnouncementInput = { title: "", body: "", tag: "Novidade", imageKey: "campo", linkLabel: "", linkUrl: "", isActive: true, sortOrder: 0 };

const toDay = (iso: string | null | undefined) => (iso ? iso.slice(0, 10) : "");
const fromDay = (day: string, end = false) => (day ? new Date(`${day}T${end ? "23:59:59" : "00:00:00"}+01:00`).toISOString() : null);

/**
 * G11 Novidades do Início (decisão 138): cartões que aparecem primeiro no carrossel da app. Só conteúdo real
 * e autorizado (regra 11 do CLAUDE.md: nada inventado sobre a NOSSA). Cada alteração fica na auditoria.
 */
export function AnnouncementsScreen() {
  const list = useAdminAnnouncements();
  const save = useSaveAnnouncement();
  const remove = useDeleteAnnouncement();
  const [editing, setEditing] = useState<{ id?: string; form: AnnouncementInput } | null>(null);
  const [error, setError] = useState<string>();

  const items = list.data ?? [];

  function edit(a?: AdminAnnouncement) {
    setError(undefined);
    setEditing(
      a
        ? {
            id: a.id,
            form: {
              title: a.title,
              body: a.body,
              tag: a.tag,
              imageKey: a.imageKey,
              linkLabel: a.link?.label ?? "",
              linkUrl: a.link?.url ?? "",
              isActive: a.isActive,
              startsAt: a.startsAt,
              endsAt: a.endsAt,
              sortOrder: a.sortOrder,
            },
          }
        : { form: { ...EMPTY } },
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const f = editing.form;
    const body: AnnouncementInput = {
      ...f,
      title: f.title.trim(),
      body: f.body.trim(),
      tag: f.tag?.trim() || "Novidade",
      linkLabel: f.linkLabel?.trim() || null,
      linkUrl: f.linkUrl?.trim() || null,
    };
    try {
      await save.mutateAsync({ id: editing.id, body });
      setEditing(null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? `${err.body.message}${err.body.rule ? ` (${err.body.rule})` : ""}` : "Não foi possível guardar.");
    }
  }

  async function toggle(a: AdminAnnouncement) {
    await save.mutateAsync({ id: a.id, body: { title: a.title, body: a.body, isActive: !a.isActive } });
  }

  async function del(a: AdminAnnouncement) {
    if (window.confirm(`Apagar «${a.title}»? Fica registado na auditoria.`)) await remove.mutateAsync(a.id);
  }

  const set = (patch: Partial<AnnouncementInput>) => editing && setEditing({ ...editing, form: { ...editing.form, ...patch } });

  return (
    <>
      <PageHeader
        title="Novidades do Início"
        actions={
          <Button onClick={() => edit()}>
            <Plus aria-hidden />
            Nova novidade
          </Button>
        }
      />
      <Alert tone="info" className="mt-4">
        Aparecem primeiro no carrossel «Dicas e novidades» da app, antes das dicas fixas (no máximo 6, pela ordem). Só
        conteúdo real e autorizado: campanhas, inscrições, avisos da cooperativa. Nada de números ou promessas que a
        plataforma não cumpre. No texto para o agricultor não se usam «limiar», «indicador», «sinistro» nem «evento».
      </Alert>

      {editing ? (
        <Card className="mt-6 p-6">
          <form onSubmit={submit} className="grid gap-4 md:grid-cols-2" noValidate>
            <h2 className="text-section font-bold md:col-span-2">{editing.id ? "Alterar novidade" : "Nova novidade"}</h2>
            <Field id="an-title" label="Título (até 80 caracteres)" className="md:col-span-2">
              <Input value={editing.form.title} onChange={(e) => set({ title: e.target.value })} maxLength={80} required />
            </Field>
            <Field id="an-body" label="Texto (até 240 caracteres)" className="md:col-span-2">
              <textarea
                value={editing.form.body}
                onChange={(e) => set({ body: e.target.value })}
                maxLength={240}
                rows={3}
                className="w-full rounded-control border border-border-strong bg-surface px-3.5 py-3 text-base"
              />
            </Field>
            <Field id="an-tag" label="Etiqueta">
              <Input value={editing.form.tag ?? ""} onChange={(e) => set({ tag: e.target.value })} maxLength={20} />
            </Field>
            <Field id="an-image" label="Imagem">
              <Select
                value={editing.form.imageKey ?? ""}
                onChange={(e) => set({ imageKey: (e.target.value || null) as AnnouncementImageKey | null })}
              >
                <option value="">Sem imagem</option>
                {ANNOUNCEMENT_IMAGE_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {IMAGES[k].label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="an-link-label" label="Texto do botão (opcional)">
              <Input value={editing.form.linkLabel ?? ""} onChange={(e) => set({ linkLabel: e.target.value })} maxLength={24} />
            </Field>
            <Field id="an-link-url" label="Ligação: https://… ou /caminho (opcional)">
              <Input value={editing.form.linkUrl ?? ""} onChange={(e) => set({ linkUrl: e.target.value })} maxLength={300} inputMode="url" />
            </Field>
            <Field id="an-start" label="Mostrar a partir de (opcional)">
              <Input type="date" value={toDay(editing.form.startsAt)} onChange={(e) => set({ startsAt: fromDay(e.target.value) })} />
            </Field>
            <Field id="an-end" label="Mostrar até (opcional)">
              <Input type="date" value={toDay(editing.form.endsAt)} onChange={(e) => set({ endsAt: fromDay(e.target.value, true) })} />
            </Field>
            <Field id="an-order" label="Ordem (0 = primeiro)">
              <Input
                type="number"
                min={0}
                max={999}
                value={editing.form.sortOrder ?? 0}
                onChange={(e) => set({ sortOrder: Math.max(0, Math.min(999, Number(e.target.value) || 0)) })}
              />
            </Field>
            <label className="flex min-h-12 items-center gap-3 self-end text-base">
              <input type="checkbox" className="size-5" checked={editing.form.isActive ?? true} onChange={(e) => set({ isActive: e.target.checked })} />
              Visível na app
            </label>
            {editing.form.imageKey && IMAGES[editing.form.imageKey].photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- pré-visualização de uma imagem local
              <img src={IMAGES[editing.form.imageKey].photo} alt="" className="h-40 w-full rounded-card object-cover md:col-span-2" />
            ) : null}
            {error ? (
              <Alert tone="err" className="md:col-span-2">
                {error}
              </Alert>
            ) : null}
            <div className="flex gap-3 md:col-span-2">
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? "A guardar…" : "Guardar"}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
                Cancelar
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <div className="mt-6 grid gap-4">
        {list.isLoading ? <p className="text-text-2">A carregar…</p> : null}
        {list.isError ? <Alert tone="err">Não foi possível carregar as novidades.</Alert> : null}
        {!list.isLoading && items.length === 0 ? (
          <Card className="flex items-center gap-3 p-6 text-text-2">
            <Megaphone aria-hidden className="size-6" />
            Ainda não há novidades. A app mostra só as dicas fixas.
          </Card>
        ) : null}
        {items.map((a) => (
          <Card key={a.id} className="flex flex-wrap items-start gap-4 p-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={a.isActive ? "ok" : "gray"}>
                  {a.isActive ? <CheckCircle2 aria-hidden className="size-4" /> : <CircleOff aria-hidden className="size-4" />}
                  {a.isActive ? "Visível" : "Escondida"}
                </Badge>
                <span className="text-small text-text-2">
                  {a.tag} · ordem {a.sortOrder}
                  {a.startsAt ? ` · de ${formatDate(a.startsAt)}` : ""}
                  {a.endsAt ? ` · até ${formatDate(a.endsAt)}` : ""}
                </span>
              </div>
              <h3 className="mt-2 font-bold">{a.title}</h3>
              <p className="mt-1 text-text-2">{a.body}</p>
              {a.link ? <p className="mt-1 text-small text-text-2">Botão «{a.link.label}» → {a.link.url}</p> : null}
            </div>
            <div className="flex gap-2">
              <Button variant="tertiary" size="sm" onClick={() => edit(a)}>
                <Pencil aria-hidden />
                Alterar
              </Button>
              <Button variant="tertiary" size="sm" onClick={() => toggle(a)} disabled={save.isPending}>
                {a.isActive ? "Esconder" : "Mostrar"}
              </Button>
              <Button variant="tertiary" size="sm" onClick={() => del(a)} disabled={remove.isPending} aria-label={`Apagar ${a.title}`}>
                <Trash2 aria-hidden />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
