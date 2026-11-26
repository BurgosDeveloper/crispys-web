import crypto from "node:crypto";
import type { Context } from "@netlify/functions";
import { getEnv } from "./db.mts";

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "X-Robots-Tag": "noindex, nofollow",
};

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

export function sanitizeText(input: string, maxLen = 120): string {
  return input
    .replace(/[\u0000-\u001F\u007F<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function getClientIp(req: Request, context?: Context): string {
  if (context?.ip) return context.ip;
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const realIp = req.headers.get("x-nf-client-connection-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export function hashIp(ip: string): string {
  const secret = getEnv("ADMIN_SESSION_SECRET") || "crispys-local-fallback";
  return crypto.createHmac("sha256", secret).update(ip).digest("hex");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

export const SESSION_COOKIE_NAME = "crispys_admin_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 12; // 12 horas

function getSessionSecret(): string {
  const secret = getEnv("ADMIN_SESSION_SECRET");
  if (!secret || secret.length < 32) {
    throw new Error("Falta clave de sesión segura en el servidor.");
  }
  return secret;
}

export function createSessionToken(username: string): string {
  const payload = {
    u: username,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SEC,
    n: crypto.randomBytes(8).toString("hex"),
  };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string | undefined): { username: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as {
      u?: string;
      exp?: number;
    };
    if (!parsed.u || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return { username: parsed.u };
  } catch {
    return null;
  }
}

export function readCookie(req: Request, name: string): string | undefined {
  const raw = req.headers.get("cookie");
  if (!raw) return undefined;
  const cookies = raw.split(";");
  for (const c of cookies) {
    const idx = c.indexOf("=");
    if (idx === -1) continue;
    const k = c.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(c.slice(idx + 1).trim());
    }
  }
  return undefined;
}

export function buildSessionCookie(req: Request, token: string): string {
  const isHttps =
    req.url.startsWith("https://") || req.headers.get("x-forwarded-proto") === "https";
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Strict",
    `Max-Age=${SESSION_MAX_AGE_SEC}`,
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(req: Request): string {
  const isHttps =
    req.url.startsWith("https://") || req.headers.get("x-forwarded-proto") === "https";
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "HttpOnly",
    "Path=/",
    "SameSite=Strict",
    "Max-Age=0",
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

export function requireAdmin(req: Request): { username: string } | null {
  const token = readCookie(req, SESSION_COOKIE_NAME);
  return verifySessionToken(token);
}

export function verifySameOrigin(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;

  const host = req.headers.get("host");
  if (!host) return false;

  const origin = req.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  const referer = req.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  return false;
}

export async function checkRateLimit(
  sql: ReturnType<typeof import("./db.mts").getSql>,
  key: string,
  maxHits: number,
  windowSeconds: number
): Promise<boolean> {
  const rows = await sql`
    INSERT INTO rate_limits (key, hits, reset_at)
    VALUES (${key}, 1, NOW() + (${windowSeconds} * INTERVAL '1 second'))
    ON CONFLICT (key) DO UPDATE SET
      hits = CASE
        WHEN rate_limits.reset_at < NOW() THEN 1
        ELSE rate_limits.hits + 1
      END,
      reset_at = CASE
        WHEN rate_limits.reset_at < NOW() THEN NOW() + (${windowSeconds} * INTERVAL '1 second')
        ELSE rate_limits.reset_at
      END
    RETURNING hits
  `;
  const hits = Number(rows[0]?.hits ?? 1);
  return hits <= maxHits;
}
