"use client";

import { useState } from "react";
import { siteConfig } from "@/lib/site-config";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

type Status = "idle" | "loading" | "success" | "error";

export default function ContactSection() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [startedAt] = useState(() => Date.now());

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      nom: data.get("nom"),
      telephone: data.get("telephone"),
      email: data.get("email"),
      adresse: data.get("adresse"),
      message: data.get("message"),
      website: data.get("website"),
      startedAt: String(startedAt),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(result.error || "Une erreur est survenue.");
        return;
      }

      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
      setErrorMessage("Impossible d'envoyer le message. Vérifiez votre connexion.");
    }
  }

  return (
    <section id="contact" className="bg-paper pb-24 pt-8">
      <div className="mx-auto max-w-6xl px-6">
        <div className="rounded-[32px] bg-ink px-8 py-16 md:px-14 md:py-20">
          <div className="grid gap-14 md:grid-cols-[0.85fr_1.15fr]">
            <RevealOnScroll>
              <p className="spec-tag text-xs uppercase tracking-[0.12em] text-orange">Contact</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-white md:text-[36px]">
                Parlons de votre projet
              </h2>
              <p className="mt-5 text-white/70">
                Envoyez-nous les détails de votre terrain et de vos besoins, nous revenons vers
                vous rapidement avec un devis.
              </p>

              <div className="mt-9 space-y-7">
                <div>
                  <p className="spec-tag text-[11px] uppercase tracking-[0.1em] text-orange">
                    Téléphone
                  </p>
                  <a href={`tel:${siteConfig.phone}`} className="text-lg text-white">
                    {siteConfig.phoneDisplay}
                  </a>
                </div>
                <div>
                  <p className="spec-tag text-[11px] uppercase tracking-[0.1em] text-orange">
                    E-mail
                  </p>
                  <a href={`mailto:${siteConfig.email}`} className="text-lg text-white">
                    {siteConfig.email}
                  </a>
                </div>
                <div>
                  <p className="spec-tag text-[11px] uppercase tracking-[0.1em] text-orange">
                    Zone d&apos;intervention
                  </p>
                  <p className="text-lg text-white">{siteConfig.areaServed} ou sur demande</p>
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={120}>
              <form onSubmit={handleSubmit} className="rounded-[24px] bg-white p-8 md:p-9">
                {/* Honeypot anti-spam, invisible pour les visiteurs */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="mb-5">
                  <label htmlFor="nom" className="mb-1.5 block text-sm font-semibold text-ink">
                    Nom et prénom
                  </label>
                  <input
                    id="nom"
                    name="nom"
                    type="text"
                    required
                    className="w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-3 text-ink focus:border-orange focus:outline focus:outline-2 focus:outline-orange"
                  />
                </div>

                <div className="mb-5">
                  <label htmlFor="telephone" className="mb-1.5 block text-sm font-semibold text-ink">
                    Téléphone
                  </label>
                  <input
                    id="telephone"
                    name="telephone"
                    type="tel"
                    required
                    className="w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-3 text-ink focus:border-orange focus:outline focus:outline-2 focus:outline-orange"
                  />
                </div>

                <div className="mb-5">
                  <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-ink">
                    E-mail
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-3 text-ink focus:border-orange focus:outline focus:outline-2 focus:outline-orange"
                  />
                </div>

                <div className="mb-5">
                  <label htmlFor="adresse" className="mb-1.5 block text-sm font-semibold text-ink">
                    Adresse postale du chantier
                  </label>
                  <input
                    id="adresse"
                    name="adresse"
                    type="text"
                    placeholder="Numéro, rue, code postal, ville"
                    required
                    className="w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-3 text-ink focus:border-orange focus:outline focus:outline-2 focus:outline-orange"
                  />
                </div>

                <div className="mb-5">
                  <label htmlFor="message" className="mb-1.5 block text-sm font-semibold text-ink">
                    Décrivez votre projet
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    placeholder="Type de clôture, longueur approximative, adresse du terrain..."
                    required
                    className="min-h-[110px] w-full rounded-xl border border-ink/15 bg-paper px-3.5 py-3 text-ink focus:border-orange focus:outline focus:outline-2 focus:outline-orange"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full rounded-full bg-ink py-3.5 font-semibold text-white transition-colors hover:bg-orange disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "loading" ? "Envoi en cours..." : "Envoyer la demande"}
                </button>

                {status === "success" && (
                  <p className="mt-4 text-sm font-medium text-green-700">
                    Merci, votre demande a bien été envoyée ! Nous revenons vers vous rapidement.
                  </p>
                )}
                {status === "error" && (
                  <p className="mt-4 text-sm font-medium text-red-600">{errorMessage}</p>
                )}

                <p className="mt-3 text-xs text-muted">
                  En envoyant ce formulaire, vos informations sont transmises à {siteConfig.name}{" "}
                  afin de traiter votre demande de devis.
                </p>
              </form>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
}
