import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  isAdminConfigured,
  verifySessionToken,
} from "@/lib/admin-auth";
import { imageSlots } from "@/lib/image-slots";
import { siteSettings } from "@/lib/site-settings";
import { services, testimonials } from "@/lib/content";
import LoginForm from "./login-form";
import LogoutButton from "./logout-button";
import ImageManager from "./image-manager";
import EmailSettings from "./email-settings";
import ServicesManager from "./services-manager";
import TestimonialsManager from "./testimonials-manager";

export const metadata = {
  title: "Administration — BCB Clôture",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const authenticated = verifySessionToken(cookieStore.get(ADMIN_COOKIE)?.value);
  const configured = isAdminConfigured();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12 font-sans text-ink">
      <header className="mb-10 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Administration</h1>
          <p className="mt-1 text-sm text-muted">BCB Clôture — gestion du site</p>
        </div>
        {authenticated && (
          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-clay px-4 py-2 text-sm font-semibold text-muted transition hover:border-orange hover:text-orange"
            >
              Voir le site ↗
            </a>
            <LogoutButton />
          </div>
        )}
      </header>

      {!configured ? (
        <p className="rounded-lg bg-orange-soft p-4 text-sm">
          L&apos;administration n&apos;est pas configurée : ajoute{" "}
          <code>ADMIN_PASSWORD</code> dans les variables d&apos;environnement.
        </p>
      ) : !authenticated ? (
        <LoginForm />
      ) : (
        <>
          <EmailSettings initialSettings={siteSettings} />
          <hr className="my-10 border-clay" />
          <ServicesManager initialItems={services} />
          <hr className="my-10 border-clay" />
          <TestimonialsManager initialItems={testimonials} />
          <hr className="my-10 border-clay" />
          <h2 className="mb-6 font-display text-2xl font-bold">Images du site</h2>
          <ImageManager slots={imageSlots} />
        </>
      )}
    </main>
  );
}
