import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { siteConfig } from "@/lib/site-config";
import { localBusinessJsonLd } from "@/lib/metadata";

// Polices auto-hébergées (fichiers woff2 commités dans app/fonts/) :
// aucun téléchargement réseau n'est nécessaire au build, contrairement à
// next/font/google qui dépend de fonts.googleapis.com.
const inter = localFont({
  src: [{ path: "./fonts/inter-var.woff2", weight: "400 600", style: "normal" }],
  variable: "--font-inter",
  display: "swap",
});

const sora = localFont({
  src: [{ path: "./fonts/sora-var.woff2", weight: "500 800", style: "normal" }],
  variable: "--font-sora",
  display: "swap",
});

const plexMono = localFont({
  src: [
    { path: "./fonts/plex-mono-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/plex-mono-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "clôture Hérault",
    "portail Hérault",
    "installation clôture",
    "grillage rigide",
    "clôture aluminium",
    "BCB Clôture",
  ],
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${inter.variable} ${sora.variable} ${plexMono.variable}`}>
      <body className="font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd()) }}
        />
        {children}
      </body>
    </html>
  );
}
