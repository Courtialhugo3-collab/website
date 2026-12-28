import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "bcb_admin_session";
const SESSION_PAYLOAD = "admin-v1";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 jours

function getSecret() {
  return process.env.ADMIN_PASSWORD || "";
}

export function isAdminConfigured() {
  return Boolean(getSecret());
}

export function verifyPassword(candidate: string) {
  const expected = getSecret();
  if (!expected || !candidate) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function sign(payload: string) {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
}

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function createSessionToken() {
  return `${SESSION_PAYLOAD}.${sign(SESSION_PAYLOAD)}`;
}

export function verifySessionToken(token: string | undefined) {
  if (!token || !getSecret()) return false;
  const dot = token.indexOf(".");
  if (dot === -1) return false;
  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (payload !== SESSION_PAYLOAD) return false;
  return safeEqual(signature, sign(payload));
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE,
};

/**
 * Garde côté serveur pour les pages /admin : vérifie la session AVANT de
 * construire les props passées aux composants. Indispensable en plus du
 * garde du layout : sans lui, les props (contenus JSON, réglages) sont quand
 * même sérialisées dans le payload RSC de la réponse, visible dans le code
 * source de la page même déconnecté.
 * Module server-only (importe next/headers) : ne pas importer côté client.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(ADMIN_COOKIE)?.value);
}
