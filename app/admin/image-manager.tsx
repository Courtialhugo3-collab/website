"use client";

import { useRef, useState } from "react";
import type { ImageSlot } from "@/lib/image-slots";

type SlotState = {
  file: File | null;
  previewUrl: string | null;
  uploading: boolean;
  message: string | null;
  isError: boolean;
};

const idleState: SlotState = {
  file: null,
  previewUrl: null,
  uploading: false,
  message: null,
  isError: false,
};

export default function ImageManager({ slots }: { slots: ImageSlot[] }) {
  const [states, setStates] = useState<Record<string, SlotState>>({});
  // Pour les emplacements optionnels : l'image actuelle est-elle absente ?
  const [missingImages, setMissingImages] = useState<Record<string, boolean>>({});
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  function setSlotState(path: string, patch: Partial<SlotState>) {
    setStates((previous) => ({
      ...previous,
      [path]: { ...(previous[path] ?? idleState), ...patch },
    }));
  }

  function onFileChange(slot: ImageSlot, file: File | null) {
    const previous = states[slot.path] ?? idleState;
    if (previous.previewUrl) URL.revokeObjectURL(previous.previewUrl);
    setSlotState(slot.path, {
      file,
      previewUrl: file ? URL.createObjectURL(file) : null,
      message: null,
      isError: false,
    });
  }

  function clearSelection(slot: ImageSlot) {
    const previous = states[slot.path] ?? idleState;
    if (previous.previewUrl) URL.revokeObjectURL(previous.previewUrl);
    if (inputRefs.current[slot.path]) inputRefs.current[slot.path]!.value = "";
    setSlotState(slot.path, { file: null, previewUrl: null, message: null });
  }

  async function onReplace(slot: ImageSlot) {
    const state = states[slot.path] ?? idleState;
    if (!state.file) return;
    setSlotState(slot.path, { uploading: true, message: null, isError: false });
    try {
      const formData = new FormData();
      formData.append("slot", slot.path);
      formData.append("file", state.file);
      const res = await fetch("/api/admin/images", { method: "POST", body: formData });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; message?: string; error?: string }
        | null;
      if (res.ok && data?.ok) {
        setSlotState(slot.path, {
          uploading: false,
          file: null,
          previewUrl: null,
          message: data.message ?? "Image remplacée.",
          isError: false,
        });
        // L'image existe désormais : elle ne sera plus considérée comme absente.
        setMissingImages((previous) => ({ ...previous, [slot.path]: false }));
        if (inputRefs.current[slot.path]) inputRefs.current[slot.path]!.value = "";
      } else {
        setSlotState(slot.path, {
          uploading: false,
          message: data?.error ?? "Erreur lors du remplacement.",
          isError: true,
        });
      }
    } catch {
      setSlotState(slot.path, {
        uploading: false,
        message: "Erreur réseau. Réessaie.",
        isError: true,
      });
    }
  }

  async function onDelete(slot: ImageSlot) {
    if (!window.confirm(`Supprimer l'image de « ${slot.label} » ?`)) return;
    setSlotState(slot.path, { uploading: true, message: null, isError: false });
    try {
      const res = await fetch(
        `/api/admin/images?slot=${encodeURIComponent(slot.path)}`,
        { method: "DELETE" }
      );
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; message?: string; error?: string }
        | null;
      if (res.ok && data?.ok) {
        setMissingImages((previous) => ({ ...previous, [slot.path]: true }));
        setSlotState(slot.path, {
          uploading: false,
          message: data.message ?? "Image supprimée.",
          isError: false,
        });
      } else {
        setSlotState(slot.path, {
          uploading: false,
          message: data?.error ?? "Erreur lors de la suppression.",
          isError: true,
        });
      }
    } catch {
      setSlotState(slot.path, {
        uploading: false,
        message: "Erreur réseau. Réessaie.",
        isError: true,
      });
    }
  }

  const sections = [...new Set(slots.map((slot) => slot.section))];

  return (
    <div className="space-y-10">
      <p className="rounded-lg bg-paper p-4 text-sm text-muted">
        Choisis une image (5 Mo max), prévisualise-la puis clique sur
        &laquo;&nbsp;Remplacer&nbsp;&raquo;. Le site sera mis à jour automatiquement dans
        environ une minute. Respecte le ratio et le format indiqués pour un rendu optimal.
      </p>

      {sections.map((section) => (
        <section key={section}>
          <h2 className="mb-4 font-display text-xl font-bold">{section}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {slots
              .filter((slot) => slot.section === section)
              .map((slot) => {
                const state = states[slot.path] ?? idleState;
                const showMissingPlaceholder =
                  slot.optional && missingImages[slot.path] && !state.previewUrl;
                return (
                  <article
                    key={slot.path}
                    className="rounded-xl border border-clay bg-white p-4 shadow-sm"
                  >
                    <h3 className="text-sm font-semibold">{slot.label}</h3>
                    <p className="mb-3 text-xs text-muted">
                      Ratio : {slot.ratio} · Format :{" "}
                      {(slot.acceptedTypes ?? ["image/jpeg"])
                        .map((t) => t.replace("image/", "").toUpperCase())
                        .join(" ou ")}
                    </p>

                    {showMissingPlaceholder ? (
                      <div className="mb-3 flex aspect-[4/3] items-center justify-center rounded-lg bg-paper p-4 text-center text-xs text-muted">
                        Aucune image pour le moment — le texte « BCB Clôture » est affiché
                        dans l&apos;en-tête à la place.
                      </div>
                    ) : (
                      <div className="mb-3 overflow-hidden rounded-lg bg-paper">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={state.previewUrl ?? slot.publicUrl}
                          alt={
                            state.previewUrl ? "Prévisualisation" : slot.label
                          }
                          className="aspect-[4/3] w-full object-cover"
                          onError={() => {
                            if (slot.optional && !state.previewUrl) {
                              setMissingImages((previous) => ({
                                ...previous,
                                [slot.path]: true,
                              }));
                            }
                          }}
                        />
                      </div>
                    )}
                    {state.previewUrl && (
                      <p className="mb-2 text-xs font-semibold text-orange-dark">
                        Prévisualisation — pas encore en ligne
                      </p>
                    )}

                    <input
                      ref={(element) => {
                        inputRefs.current[slot.path] = element;
                      }}
                      type="file"
                      accept={(slot.acceptedTypes ?? ["image/jpeg"]).join(",")}
                      onChange={(event) =>
                        onFileChange(slot, event.target.files?.[0] ?? null)
                      }
                      className="mb-3 block w-full text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-paper file:px-3 file:py-2 file:text-xs file:font-semibold file:text-ink hover:file:bg-clay-light"
                    />

                    <div className="flex gap-2">
                      <button
                        onClick={() => onReplace(slot)}
                        disabled={!state.file || state.uploading}
                        className="flex-1 rounded-lg bg-orange px-3 py-2 text-sm font-semibold text-white transition hover:bg-orange-dark disabled:opacity-40"
                      >
                        {state.uploading ? "Envoi…" : "Remplacer"}
                      </button>
                      {state.file && !state.uploading && (
                        <button
                          onClick={() => clearSelection(slot)}
                          className="rounded-lg border border-clay px-3 py-2 text-sm text-muted transition hover:border-orange hover:text-orange"
                        >
                          Annuler
                        </button>
                      )}
                    </div>

                    {slot.optional && !missingImages[slot.path] && !state.previewUrl && (
                      <button
                        onClick={() => onDelete(slot)}
                        disabled={state.uploading}
                        className="mt-2 w-full rounded-lg border border-clay px-3 py-2 text-xs text-muted transition hover:border-orange-dark hover:text-orange-dark disabled:opacity-40"
                      >
                        Supprimer l&apos;image (revenir au texte)
                      </button>
                    )}

                    {state.message && (
                      <p
                        className={`mt-3 text-xs ${
                          state.isError ? "text-orange-dark" : "text-green-700"
                        }`}
                      >
                        {state.message}
                      </p>
                    )}
                  </article>
                );
              })}
          </div>
        </section>
      ))}
    </div>
  );
}
