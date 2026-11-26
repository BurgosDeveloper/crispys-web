import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import { ensureSchema, getEnv, getSql } from "./lib/db.mts";
import {
  buildSessionCookie,
  checkRateLimit,
  clearSessionCookie,
  createSessionToken,
  getClientIp,
  hashIp,
  hashPassword,
  jsonResponse,
  requireAdmin,
  sanitizeText,
  verifyPassword,
  verifySameOrigin,
} from "./lib/security.mts";

const LoginSchema = z.object({
  username: z.string().min(2).max(40),
  password: z.string().min(4).max(120),
});

const PasswordSchema = z.object({
  currentPassword: z.string().min(4).max(120),
  newPassword: z.string().min(8).max(120),
});

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const path = url.pathname;

  await ensureSchema();
  const sql = getSql();

  if (path === "/api/admin/me" && req.method === "GET") {
    const admin = requireAdmin(req);
    if (!admin) {
      return jsonResponse({ authenticated: false }, 401);
    }
    return jsonResponse({ authenticated: true, username: admin.username });
  }

  if (path === "/api/admin/logout" && req.method === "POST") {
    return jsonResponse(
      { ok: true },
      200,
      { "Set-Cookie": clearSessionCookie(req) }
    );
  }

  if (path === "/api/admin/login" && req.method === "POST") {
    const ipHash = hashIp(getClientIp(req, context));
    const allowed = await checkRateLimit(sql, `login:${ipHash}`, 8, 900);
    if (!allowed) {
      return jsonResponse(
        { error: "Demasiados intentos seguidos. Espera 15 minutos antes de probar otra vez." },
        429
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse({ error: "Escribe tu usuario y tu clave." }, 400);
    }

    const username = sanitizeText(parsed.data.username.toLowerCase(), 40);
    const password = parsed.data.password;

    // Si aún no hay usuarios en BD, crear el usuario inicial desde la variable protegida
    const existingCount = await sql`SELECT COUNT(*)::int AS count FROM admin_users`;
    if (Number(existingCount[0]?.count ?? 0) === 0) {
      const initialPass = getEnv("ADMIN_INITIAL_PASSWORD");
      if (initialPass) {
        await sql`
          INSERT INTO admin_users (username, password_hash)
          VALUES ('admin', ${hashPassword(initialPass)})
          ON CONFLICT (username) DO NOTHING
        `;
      }
    }

    const users = await sql`
      SELECT id, username, password_hash, failed_attempts, locked_until
      FROM admin_users
      WHERE username = ${username}
      LIMIT 1
    `;

    const user = users[0];
    if (!user) {
      return jsonResponse({ error: "Usuario o clave incorrectos." }, 401);
    }

    if (user.locked_until && new Date(String(user.locked_until)) > new Date()) {
      return jsonResponse(
        { error: "Acceso pausado por seguridad tras varios intentos. Intenta en 15 minutos." },
        429
      );
    }

    const valid = verifyPassword(password, String(user.password_hash));
    if (!valid) {
      const attempts = Number(user.failed_attempts ?? 0) + 1;
      const shouldLock = attempts >= 5;
      await sql`
        UPDATE admin_users
        SET
          failed_attempts = ${attempts},
          locked_until = ${shouldLock ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null},
          updated_at = NOW()
        WHERE id = ${user.id}
      `;
      return jsonResponse({ error: "Usuario o clave incorrectos." }, 401);
    }

    await sql`
      UPDATE admin_users
      SET failed_attempts = 0, locked_until = NULL, updated_at = NOW()
      WHERE id = ${user.id}
    `;

    const token = createSessionToken(String(user.username));
    return jsonResponse(
      { authenticated: true, username: user.username },
      200,
      { "Set-Cookie": buildSessionCookie(req, token) }
    );
  }

  if (path === "/api/admin/password" && req.method === "POST") {
    if (!verifySameOrigin(req)) {
      return jsonResponse({ error: "Solicitud no autorizada." }, 403);
    }
    const admin = requireAdmin(req);
    if (!admin) {
      return jsonResponse({ error: "Tu acceso venció. Vuelve a entrar." }, 401);
    }

    const body = await req.json().catch(() => null);
    const parsed = PasswordSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "La nueva clave debe tener al menos 8 caracteres." },
        400
      );
    }

    const users = await sql`
      SELECT id, password_hash FROM admin_users WHERE username = ${admin.username} LIMIT 1
    `;
    const user = users[0];
    if (!user || !verifyPassword(parsed.data.currentPassword, String(user.password_hash))) {
      return jsonResponse({ error: "La clave actual no coincide." }, 400);
    }

    const nextHash = hashPassword(parsed.data.newPassword);
    await sql`
      UPDATE admin_users SET password_hash = ${nextHash}, updated_at = NOW() WHERE id = ${user.id}
    `;
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ error: "Ruta no encontrada." }, 404);
};

export const config: Config = {
  path: [
    "/api/admin/login",
    "/api/admin/logout",
    "/api/admin/me",
    "/api/admin/password",
  ],
  method: ["GET", "POST"],
};
