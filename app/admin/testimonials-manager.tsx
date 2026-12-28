"use client";

import { useRef, useState } from "react";
import { initialsFrom, type TestimonialItem } from "@/lib/content";

type Draft = {
  quote: string;
  author: string;
  role: string;
  file: File | null;
  previewUrl: string | null;
  removePhoto: boolean;
};
type Feedback = { text: string; isError: boolean };

const inputClass =
  "w-full rounded-lg border border-clay px-3 py-2 text-sm outline-none focus:border-orange";

const emptyDraft: Draft = {
  quote: "",
  author: "",
  role: "",
  file: null,
  previewUrl: null,
  removePhoto: false,
};

export default function TestimonialsManager({
  initialItems,
}: {
  initialItems: TestimonialItem[];
}) {
  const [items, setItems] = useState<TestimonialItem[]>(initialItems);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [feedback, setFeedback] = useState<Record<string, Feedback>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [addDraft, setAddDraft] = useState<Draft>(emptyDraft);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  const draftFor = (item: TestimonialItem): Draft =>
    drafts[item.id] ?? {
      quote: item.quote,
      author: item.author,
      role: item.role,
      file: null,
      previewUrl: null,
      removePhoto: false,
    };

  function setDraft(id: string, patch: Partial<Draft>) {
    setDrafts((prev) => {
      const item = items.find((i) => i.id === id);
      const base: Draft = prev[id] ?? {
        quote: item?.quote ?? "",
        author: item?.author ?? "",
        role: item?.role ?? "",
        file: null,
        previewUrl: null,
        removePhoto: false,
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

  function pickFile(id: string, file: File | null) {
    const prev = drafts[id];
    if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
    setDraft(id, {
      file,
      previewUrl: file ? URL.createObjectURL(file) : null,
      removePhoto: false,
    });
  }

  async function saveItem(item: TestimonialItem) {
    const draft = draftFor(item);
    setBusy((p) => ({ ...p, [item.id]: true }));
    setItemFeedback(item.id, null);
    try {
      const form = new FormData();
      form.append("action", "update");
      form.append("id", item.id);
      form.append("quote", draft.quote);
      form.append("author", draft.author);
      form.append("role", draft.role);
      if (draft.file) form.append("photo", draft.file);
      if (draft.removePhoto) form.append("removePhoto", "true");
      const res = await fetch("/api/admin/testimonials", { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
      } | null;
      if (res.ok && data?.ok) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id
              ? {
                  ...i,
                  quote: draft.quote,
                  author: draft.author,
                  role: draft.role,
                  photo: draft.file
                    ? (i.photo ?? `/images/avis/${i.id}.jpg`)
                    : draft.removePhoto
                      ? null
                      : i.photo,
                }
              : i
          )
        );
        setDrafts((prev) => {
          const next = { ...prev };
          delete next[item.id];
          return next;
        });
        if (fileInputs.current[item.id]) fileInputs.current[item.id]!.value = "";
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

  async function deleteItem(item: TestimonialItem) {
    if (!window.confirm(`Supprimer l'avis de « ${item.author} » ?`)) return;
    setBusy((p) => ({ ...p, [item.id]: true }));
    try {
      const res = await fetch(`/api/admin/testimonials?id=${encodeURIComponent(item.id)}`, {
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
    try {
      const res = await fetch("/api/admin/testimonials", {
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
      form.append("quote", addDraft.quote);
      form.append("author", addDraft.author);
      form.append("role", addDraft.role);
      if (addDraft.file) form.append("photo", addDraft.file);
      const res = await fetch("/api/admin/testimonials", { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        item?: TestimonialItem;
        message?: string;
        error?: string;
      } | null;
      if (res.ok && data?.ok && data.item) {
        setItems((prev) => [...prev, data.item!]);
        if (addDraft.previewUrl) URL.revokeObjectURL(addDraft.previewUrl);
        setAddDraft(emptyDraft);
        if (fileInputs.current["add"]) fileInputs.current["add"]!.value = "";
        setItemFeedback("add", { text: data.message ?? "Avis ajouté.", isError: false });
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

  function photoBlock(item: TestimonialItem, draft: Draft) {
    const src = draft.previewUrl ?? (draft.removePhoto ? null : item.photo);
    if (src) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={draft.previewUrl ? "Prévisualisation" : item.author}
          className="aspect-square w-full rounded-full bg-paper object-cover"
        />
      );
    }
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-full bg-orange-soft">
        <span className="font-display text-2xl font-bold text-orange">
          {initialsFrom(draft.author || item.author)}
        </span>
      </div>
    );
  }

  return (
    <section>
      <h2 className="mb-2 font-display text-2xl font-bold">Avis clients</h2>
      <p className="mb-6 text-sm text-muted">
        Modifie la citation, l&apos;auteur, le rôle et la photo de chaque avis, change leur ordre,
        ou ajoute/supprime un avis. Sans photo, les initiales de l&apos;auteur sont affichées.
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
                <div className="w-full shrink-0 sm:w-28">
                  {photoBlock(item, draft)}
                  <input
                    ref={(el) => {
                      fileInputs.current[item.id] = el;
                    }}
                    type="file"
                    accept="image/jpeg"
                    onChange={(e) => pickFile(item.id, e.target.files?.[0] ?? null)}
                    className="mt-2 block w-full text-xs text-muted file:mr-2 file:rounded-lg file:border-0 file:bg-paper file:px-2 file:py-1.5 file:text-xs file:font-semibold file:text-ink hover:file:bg-clay-light"
                  />
                  {item.photo && !draft.file && (
                    <label className="mt-2 flex items-center gap-2 text-xs text-muted">
                      <input
                        type="checkbox"
                        checked={draft.removePhoto}
                        onChange={(e) => setDraft(item.id, { removePhoto: e.target.checked })}
                        className="h-3.5 w-3.5 accent-orange"
                      />
                      Retirer la photo (initiales)
                    </label>
                  )}
                  {draft.previewUrl && (
                    <p className="mt-1 text-xs font-semibold text-orange-dark">
                      Prévisualisation — pas encore en ligne
                    </p>
                  )}
                </div>

                <div className="flex-1 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Citation</label>
                    <textarea
                      rows={3}
                      value={draft.quote}
                      maxLength={500}
                      onChange={(e) => setDraft(item.id, { quote: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Auteur</label>
                      <input
                        type="text"
                        value={draft.author}
                        maxLength={80}
                        onChange={(e) => setDraft(item.id, { author: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">
                        Rôle (ex. Particulier, Hérault)
                      </label>
                      <input
                        type="text"
                        value={draft.role}
                        maxLength={80}
                        onChange={(e) => setDraft(item.id, { role: e.target.value })}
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
        <h3 className="mb-3 text-sm font-semibold">Ajouter un avis</h3>
        <div className="space-y-3">
          <textarea
            rows={3}
            placeholder="Citation du client"
            value={addDraft.quote}
            maxLength={500}
            onChange={(e) => setAddDraft((p) => ({ ...p, quote: e.target.value }))}
            className={inputClass}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Auteur (ex. Mme Martin)"
              value={addDraft.author}
              maxLength={80}
              onChange={(e) => setAddDraft((p) => ({ ...p, author: e.target.value }))}
              className={inputClass}
            />
            <input
              type="text"
              placeholder="Rôle (ex. Particulier, Hérault)"
              value={addDraft.role}
              maxLength={80}
              onChange={(e) => setAddDraft((p) => ({ ...p, role: e.target.value }))}
              className={inputClass}
            />
          </div>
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
          {addDraft.previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={addDraft.previewUrl}
              alt="Prévisualisation"
              className="aspect-square w-24 rounded-full bg-paper object-cover"
            />
          )}
          <button
            onClick={addItem}
            disabled={busy.add || !addDraft.quote.trim() || !addDraft.author.trim()}
            className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-dark disabled:opacity-40"
          >
            {busy.add ? "Envoi…" : "Ajouter l'avis"}
          </button>
          {feedback.add && (
            <p
              className={`text-xs ${
                feedback.add.isError ? "text-orange-dark" : "text-green-700"
              }`}
            >
              {feedback.add.text}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
