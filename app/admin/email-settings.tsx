"use client";

import { useMemo, useState } from "react";
import type { SiteSettings } from "@/lib/site-settings";

function formatDateFr(isoDate: string) {
  if (!isoDate) return "";
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

export default function EmailSettings({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  const autoReply = settings.autoReply;

  function patchAutoReply(patch: Partial<SiteSettings["autoReply"]>) {
    setSettings((previous) => ({
      autoReply: { ...previous.autoReply, ...patch },
    }));
  }

  function patchAbsence(patch: Partial<SiteSettings["autoReply"]["absence"]>) {
    setSettings((previous) => ({
      autoReply: {
        ...previous.autoReply,
        absence: { ...previous.autoReply.absence, ...patch },
      },
    }));
  }

  // Aperçu en direct, avec un nom d'exemple.
  const preview = useMemo(() => {
    const absence = autoReply.absence;
    const rawBody = absence.enabled ? absence.message : autoReply.body;
    const returnDate = formatDateFr(absence.returnDate) || "JJ/MM/AAAA";
    const replace = (text: string) =>
      text.replace(/\{nom\}/g, "Jean Dupont").replace(/\{dateRetour\}/g, returnDate);
    return {
      subject: replace(autoReply.subject),
      body: replace(rawBody),
    };
  }, [autoReply]);

  async function onSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
      } | null;
      if (res.ok && data?.ok) {
        setFeedback({
          text: data.message ?? "Réglages enregistrés.",
          isError: false,
        });
      } else {
        setFeedback({
          text: data?.error ?? "Erreur lors de l'enregistrement.",
          isError: true,
        });
      }
    } catch {
      setFeedback({ text: "Erreur réseau. Réessaie.", isError: true });
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-clay px-3 py-2 text-sm outline-none focus:border-orange";

  return (
    <section>
      <h2 className="mb-2 font-display text-2xl font-bold">E-mail de confirmation</h2>
      <p className="mb-6 text-sm text-muted">
        E-mail envoyé automatiquement au client après sa demande de devis. Utilise{" "}
        <code>{"{nom}"}</code> pour insérer son nom et <code>{"{dateRetour}"}</code> pour la
        date de retour (mode absence).
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-clay bg-white p-5 shadow-sm">
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={autoReply.enabled}
              onChange={(event) => patchAutoReply({ enabled: event.target.checked })}
              className="h-4 w-4 accent-orange"
            />
            Activer l&apos;e-mail de confirmation
          </label>

          <div>
            <label htmlFor="ar-subject" className="mb-1 block text-sm font-semibold">
              Sujet
            </label>
            <input
              id="ar-subject"
              type="text"
              value={autoReply.subject}
              maxLength={150}
              onChange={(event) => patchAutoReply({ subject: event.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="ar-body" className="mb-1 block text-sm font-semibold">
              Message
            </label>
            <textarea
              id="ar-body"
              rows={7}
              value={autoReply.body}
              maxLength={3000}
              onChange={(event) => patchAutoReply({ body: event.target.value })}
              className={inputClass}
            />
          </div>

          <div className="rounded-lg bg-paper p-4">
            <label className="flex items-center gap-3 text-sm font-semibold">
              <input
                type="checkbox"
                checked={autoReply.absence.enabled}
                onChange={(event) => patchAbsence({ enabled: event.target.checked })}
                className="h-4 w-4 accent-orange"
              />
              Mode absence (vacances, fermeture…)
            </label>
            {autoReply.absence.enabled && (
              <div className="mt-3 space-y-3">
                <div>
                  <label htmlFor="abs-message" className="mb-1 block text-xs font-semibold">
                    Message d&apos;absence (remplace le message standard)
                  </label>
                  <textarea
                    id="abs-message"
                    rows={4}
                    value={autoReply.absence.message}
                    maxLength={3000}
                    onChange={(event) => patchAbsence({ message: event.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="abs-date" className="mb-1 block text-xs font-semibold">
                    Date de retour
                  </label>
                  <input
                    id="abs-date"
                    type="date"
                    value={autoReply.absence.returnDate}
                    onChange={(event) => patchAbsence({ returnDate: event.target.value })}
                    className="rounded-lg border border-clay px-3 py-2 text-sm outline-none focus:border-orange"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            onClick={onSave}
            disabled={saving}
            className="w-full rounded-lg bg-orange px-4 py-2 font-semibold text-white transition hover:bg-orange-dark disabled:opacity-60"
          >
            {saving ? "Enregistrement…" : "Enregistrer les réglages"}
          </button>
          {feedback && (
            <p
              className={`text-sm ${
                feedback.isError ? "text-orange-dark" : "text-green-700"
              }`}
            >
              {feedback.text}
            </p>
          )}
        </div>

        <div className="h-fit rounded-xl border border-clay bg-white p-5 shadow-sm">
          <h3 className="mb-1 text-sm font-semibold">
            Aperçu (exemple avec « Jean Dupont »)
          </h3>
          <p className="mb-4 text-xs text-muted">
            {!autoReply.enabled
              ? "E-mail désactivé — aucun envoi aux clients."
              : autoReply.absence.enabled
                ? "Mode absence actif — c'est le message d'absence qui sera envoyé."
                : "Message standard."}
          </p>
          <div className="rounded-lg border border-clay-light bg-paper p-4 text-sm">
            <p className="mb-2 border-b border-clay-light pb-2">
              <span className="font-semibold">Objet :</span> {preview.subject || "(vide)"}
            </p>
            <p className="whitespace-pre-wrap">{preview.body || "(message vide)"}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
