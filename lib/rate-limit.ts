import { Ratelimit } from "@upstash/ratelimit";
import type { Duration } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const limiters = new Map<string, Ratelimit | null>();

function getLimiter(limit: number, window: Duration): Ratelimit | null {
  const key = `${limit}:${window}`;
  if (limiters.has(key)) return limiters.get(key) ?? null;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    limiters.set(key, null);
    return null;
  }
  const redis = new Redis({ url, token });
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, window),
    prefix: "bcb-cloture",
  });
  limiters.set(key, limiter);
  return limiter;
}

export function getClientIp(request: Request): string {
  // Vercel ajoute l'IP réelle du client EN FIN de X-Forwarded-For : les
  // entrées précédentes peuvent être forgées par le client (rotation d'IP
  // pour contourner le rate limiting). On prend donc la DERNIÈRE entrée.
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const entries = forwarded
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);
    if (entries.length > 0) return entries[entries.length - 1];
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Rate limiting par IP via Upstash Redis.
 * Fail-open volontaire : si Redis n'est pas configuré ou rencontre une erreur,
 * la requête est laissée passer — on ne bloque jamais un vrai client à cause
 * d'une panne du service de rate limiting (l'erreur est loguée).
 */
export async function isAllowed(
  request: Request,
  scope: string,
  limit = 5,
  window: Duration = "1 h"
): Promise<boolean> {
  const limiter = getLimiter(limit, window);
  if (!limiter) return true;
  try {
    const { success } = await limiter.limit(`${scope}:${getClientIp(request)}`);
    return success;
  } catch (error) {
    console.error("Erreur rate limiting (fail-open) :", error);
    return true;
  }
}
