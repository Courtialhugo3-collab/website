import { isAdminAuthenticated, isAdminConfigured } from "@/lib/admin-auth";
import LoginForm from "./login-form";
import LogoutButton from "./logout-button";
import AdminNav from "./nav";

export const metadata = {
  title: "Administration — BCB Clôture",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authenticated = await isAdminAuthenticated();
  const configured = isAdminConfigured();

  if (!configured) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16 font-sans text-ink">
        <h1 className="font-display text-2xl font-bold">Administration</h1>
        <p className="mt-4 rounded-lg bg-orange-soft p-4 text-sm">
          L&apos;administration n&apos;est pas configurée : ajoute{" "}
          <code>ADMIN_PASSWORD</code> dans les variables d&apos;environnement.
        </p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 font-sans text-ink">
        <h1 className="mb-1 font-display text-2xl font-bold">Administration</h1>
        <p className="mb-6 text-sm text-muted">BCB Clôture — connecte-toi pour continuer.</p>
        <LoginForm />
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <header className="border-b border-clay bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div>
            <p className="font-display text-lg font-bold leading-tight">Administration</p>
            <p className="text-xs text-muted">BCB Clôture — gestion du site</p>
          </div>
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
        </div>
        <AdminNav />
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
