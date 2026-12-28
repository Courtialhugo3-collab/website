"use client";

import { useRef, useState } from "react";
import type { ServiceItem } from "@/lib/content";

type Draft = { title: string; spec: string; file: File | null; previewUrl: string | null };
type Feedback = { text: string; isError: boolean };

const inputClass =
  "w-full rounded-lg border border-clay px-3 py-2 text-sm outline-none focus:border-orange";

export default function ServicesManager({
  initialItems,
}: {
  initialItems: ServiceItem[];
}) {
  const [items, setItems] = useState<ServiceItem[]>(initialItems);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [feedback, setFeedback] = useState<Record<string, Feedback>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [addDraft, setAddDraft] = useState<Draft>({
    title: "",
    spec: "",
    file: null,
    previewUrl: null,
  });
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  const draftFor = (item: ServiceItem): Draft =>
    drafts[item.id] ?? { title: item.title, spec: item.spec, file: null, previewUrl: null };

  function setDraft(id: string, patch: Partial<Draft>) {
    setDrafts((prev) => {
      const item = items.find((i) => i.id === id);
      const base: Draft = prev[id] ?? {
        title: item?.title ?? "",
        spec: item?.spec ?? "",
        file: null,
        previewUrl: null,
      };
      return { ...prev, [id]: { ...base, ...patch } };
    });
  }

  function setItemFeedback(id: string, fb: Feedback | null) {
    setFeedback((prev) => {
      const next = { ...prev };
      if (fb) next[id] = fb;
      else delete next[id];
      return next;
    });
  }

  function pickFile(id: string, file: File | null, current?: Draft) {
    const prev = current ?? drafts[id];
    if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
    setDraft(id, { file, previewUrl: file ? URL.createObjectURL(file) : null });
  }

  async function saveItem(item: ServiceItem) {
    const draft = draftFor(item);
    setBusy((p) => ({ ...p, [item.id]: true }));
    setItemFeedback(item.id, null);
    try {
      const form = new FormData();
      form.append("action", "update");
      form.append("id", item.id);
      form.append("title", draft.title);
      form.append("spec", draft.spec);
      if (draft.file) form.append("image", draft.file);
      const res = await fetch("/api/admin/services", { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
      } | null;
      if (res.ok && data?.ok) {
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, title: draft.title, spec: draft.spec } : i))
        );
        pickFile(item.id, null, draft);
        setItemFeedback(item.id, { text: data.message ?? "Enregistré.", isError: false });
      } else {
        setItemFeedback(item.id, {
          text: data?.error ?? "Erreur lors de l'enregistrement.",
          isError: true,
        });
      }
    } catch {
      setItemFeedback(item.id, { text: "Erreur réseau. Réessaie.", isError: true });
    } finally {
      setBusy((p) => ({ ...p, [item.id]: false }));
    }
  }

  async function deleteItem(item: ServiceItem) {
    if (!window.confirm(`Supprimer la catégorie « ${item.title} » ?`)) return;
    setBusy((p) => ({ ...p, [item.id]: true }));
    try {
      const res = await fetch(`/api/admin/services?id=${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
      } | null;
      if (res.ok && data?.ok) {
        setItems((prev) => prev.filter((i) => i.id !== item.id));
      } else {
        setItemFeedback(item.id, {
          text: data?.error ?? "Erreur lors de la suppression.",
          isError: true,
        });
      }
    } catch {
      setItemFeedback(item.id, { text: "Erreur réseau. Réessaie.", isError: true });
    } finally {
      setBusy((p) => ({ ...p, [item.id]: false }));
    }
  }

  async function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const previous = items;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    setItemFeedback(next[target].id, null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: next.map((i) => i.id) }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
      } | null;
      if (res.ok && data?.ok) {
        setItemFeedback(next[target].id, {
          text: data.message ?? "Ordre mis à jour.",
          isError: false,
        });
      } else {
        setItems(previous);
        setItemFeedback(next[target].id, {
          text: data?.error ?? "Erreur lors du réordonnancement.",
          isError: true,
        });
      }
    } catch {
      setItems(previous);
      setItemFeedback(next[target].id, { text: "Erreur réseau. Réessaie.", isError: true });
    }
  }

  async function addItem() {
    setBusy((p) => ({ ...p, add: true }));
    setItemFeedback("add", null);
    try {
      const form = new FormData();
      form.append("action", "create");
      form.append("title", addDraft.title);
      form.append("spec", addDraft.spec);
      if (addDraft.file) form.append("image", addDraft.file);
      const res = await fetch("/api/admin/services", { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        item?: ServiceItem;
        message?: string;
        error?: string;
      } | null;
      if (res.ok && data?.ok && data.item) {
        setItems((prev) => [...prev, data.item!]);
        if (addDraft.previewUrl) URL.revokeObjectURL(addDraft.previewUrl);
        setAddDraft({ title: "", spec: "", file: null, previewUrl: null });
        if (fileInputs.current["add"]) fileInputs.current["add"]!.value = "";
        setItemFeedback("add", { text: data.message ?? "Catégorie ajoutée.", isError: false });
      } else {
        setItemFeedback("add", {
          text: data?.error ?? "Erreur lors de l'ajout.",
          isError: true,
        });
      }
    } catch {
      setItemFeedback("add", { text: "Erreur réseau. Réessaie.", isError: true });
    } finally {
      setBusy((p) => ({ ...p, add: false }));
    }
  }

  return (
    <section>
      <h2 className="mb-2 font-display text-2xl font-bold">Catégories de clôtures</h2>
      <p className="mb-6 text-sm text-muted">
        Modifie le titre, le badge et l&apos;image de chaque carte, change leur ordre avec les
        flèches, ou ajoute/supprime une catégorie. Chaque changement est en ligne en ~1 minute.
      </p>

      <div className="space-y-4">
        {items.map((item, index) => {
          const draft = draftFor(item);
          const fb = feedback[item.id];
          const isBusy = busy[item.id];
          return (
            <article
              key={item.id}
              className="rounded-xl border border-clay bg-white p-4 shadow-sm"
            >
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="w-full shrink-0 sm:w-40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={draft.previewUrl ?? item.image}
                    alt={draft.previewUrl ? "Prévisualisation" : item.title}
                    className="aspect-[4/3] w-full rounded-lg bg-paper object-cover"
                  />
                  <input
                    ref={(el) => {
                      fileInputs.current[item.id] = el;
                    }}
                    type="file"
                    accept="image/jpeg"
                    onChange={(e) => pickFile(item.id, e.target.files?.[0] ?? null)}
                    className="mt-2 block w-full text-xs text-muted file:mr-2 file:rounded-lg file:border-0 file:bg-paper file:px-2 file:py-1.5 file:text-xs file:font-semibold file:text-ink hover:file:bg-clay-light"
                  />
                  {draft.previewUrl && (
                    <p className="mt-1 text-xs font-semibold text-orange-dark">
                      Prévisualisation — pas encore en ligne
                    </p>
                  )}
                </div>

                <div className="flex-1 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Titre</label>
                      <input
                        type="text"
                        value={draft.title}
                        maxLength={80}
                        onChange={(e) => setDraft(item.id, { title: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">
                        Badge (ex. H.180 · ACIER)
                      </label>
                      <input
                        type="text"
                        value={draft.spec}
                        maxLength={40}
                        onChange={(e) => setDraft(item.id, { spec: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => saveItem(item)}
                      disabled={isBusy}
                      className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-dark disabled:opacity-40"
                    >
                      {isBusy ? "Envoi…" : "Enregistrer"}
                    </button>
                    <button
                      onClick={() => move(index, -1)}
                      disabled={index === 0 || isBusy}
                      aria-label="Monter"
                      className="rounded-lg border border-clay px-3 py-2 text-sm text-muted transition hover:border-orange hover:text-orange disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      onClick={() => move(index, 1)}
                      disabled={index === items.length - 1 || isBusy}
                      aria-label="Descendre"
                      className="rounded-lg border border-clay px-3 py-2 text-sm text-muted transition hover:border-orange hover:text-orange disabled:opacity-30"
                    >
                      ↓
                    </button>
                    <button
                      onClick={() => deleteItem(item)}
                      disabled={isBusy}
                      className="rounded-lg border border-clay px-3 py-2 text-sm text-muted transition hover:border-orange-dark hover:text-orange-dark disabled:opacity-40"
                    >
                      Supprimer
                    </button>
                  </div>
                  {fb && (
                    <p
                      className={`text-xs ${fb.isError ? "text-orange-dark" : "text-green-700"}`}
                    >
                      {fb.text}
                    </p>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-6 rounded-xl border border-dashed border-clay bg-paper/50 p-4">
        <h3 className="mb-3 text-sm font-semibold">Ajouter une catégorie</h3>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input
            type="text"
            placeholder="Titre (ex. Clôture bois)"
            value={addDraft.title}
            maxLength={80}
            onChange={(e) => setAddDraft((p) => ({ ...p, title: e.target.value }))}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Badge (ex. H.200 · BOIS)"
            value={addDraft.spec}
            maxLength={40}
            onChange={(e) => setAddDraft((p) => ({ ...p, spec: e.target.value }))}
            className={inputClass}
          />
          <input
            ref={(el) => {
              fileInputs.current["add"] = el;
            }}
            type="file"
            accept="image/jpeg"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              if (addDraft.previewUrl) URL.revokeObjectURL(addDraft.previewUrl);
              setAddDraft((p) => ({
                ...p,
                file,
                previewUrl: file ? URL.createObjectURL(file) : null,
              }));
            }}
            className="block w-full text-xs text-muted file:mr-2 file:rounded-lg file:border-0 file:bg-white file:px-2 file:py-2 file:text-xs file:font-semibold file:text-ink hover:file:bg-clay-light"
          />
        </div>
        {addDraft.previewUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={addDraft.previewUrl}
            alt="Prévisualisation"
            className="mt-3 aspect-[4/3] w-40 rounded-lg bg-paper object-cover"
          />
        )}
        <button
          onClick={addItem}
          disabled={busy.add || !addDraft.title.trim() || !addDraft.file}
          className="mt-3 rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-dark disabled:opacity-40"
        >
          {busy.add ? "Envoi…" : "Ajouter la catégorie"}
        </button>
        {feedback.add && (
          <p
            className={`mt-2 text-xs ${
              feedback.add.isError ? "text-orange-dark" : "text-green-700"
            }`}
          >
            {feedback.add.text}
          </p>
        )}
      </div>
    </section>
  );
}
