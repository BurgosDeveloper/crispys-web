import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import { ensureSchema, getSql } from "./lib/db.mts";
import {
  jsonResponse,
  requireAdmin,
  sanitizeText,
  verifySameOrigin,
} from "./lib/security.mts";

const CreateFlavorSchema = z.object({
  name: z.string().min(2).max(60),
  available: z.boolean().optional().default(true),
});

const UpdateFlavorSchema = z.object({
  name: z.string().min(2).max(60).optional(),
  available: z.boolean().optional(),
});

export default async (req: Request, context: Context) => {
  const admin = requireAdmin(req);
  if (!admin) {
    return jsonResponse({ error: "Acceso restringido." }, 401);
  }

  await ensureSchema();
  const sql = getSql();

  if (req.method === "GET") {
    const flavors = await sql`
      SELECT
        id,
        name,
        available,
        sort_order AS "sortOrder"
      FROM soda_flavors
      ORDER BY sort_order ASC, id ASC
    `;
    return jsonResponse({ flavors });
  }

  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: "Solicitud no autorizada." }, 403);
  }

  if (req.method === "POST") {
    const body = await req.json().catch(() => null);
    const parsed = CreateFlavorSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse({ error: "Escribe un nombre válido para el sabor." }, 400);
    }

    const cleanName = sanitizeText(parsed.data.name, 60);
    if (cleanName.length < 2) {
      return jsonResponse({ error: "El nombre del sabor es muy corto." }, 400);
    }

    const existing = await sql`
      SELECT id FROM soda_flavors WHERE LOWER(name) = LOWER(${cleanName}) LIMIT 1
    `;
    if (existing.length > 0) {
      return jsonResponse({ error: "Ese sabor ya existe en tu lista." }, 409);
    }

    const maxRow = await sql`SELECT COALESCE(MAX(sort_order), 0)::int AS max_sort FROM soda_flavors`;
    const nextSort = Number(maxRow[0]?.max_sort ?? 0) + 1;

    const created = await sql`
      INSERT INTO soda_flavors (name, available, sort_order)
      VALUES (${cleanName}, ${parsed.data.available}, ${nextSort})
      RETURNING id, name, available, sort_order AS "sortOrder"
    `;
    return jsonResponse({ flavor: created[0] }, 201);
  }

  const flavorId = Number(context.params?.id);
  if (!Number.isInteger(flavorId) || flavorId <= 0) {
    return jsonResponse({ error: "Sabor no encontrado." }, 400);
  }

  if (req.method === "PATCH") {
    const body = await req.json().catch(() => null);
    const parsed = UpdateFlavorSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse({ error: "Datos no válidos." }, 400);
    }

    const curRows = await sql`SELECT * FROM soda_flavors WHERE id = ${flavorId} LIMIT 1`;
    const cur = curRows[0];
    if (!cur) {
      return jsonResponse({ error: "Sabor no encontrado." }, 404);
    }

    const nextName =
      parsed.data.name !== undefined ? sanitizeText(parsed.data.name, 60) : cur.name;

    const updated = await sql`
      UPDATE soda_flavors
      SET
        name = ${nextName},
        available = ${parsed.data.available ?? cur.available},
        updated_at = NOW()
      WHERE id = ${flavorId}
      RETURNING id, name, available, sort_order AS "sortOrder"
    `;
    return jsonResponse({ flavor: updated[0] });
  }

  if (req.method === "DELETE") {
    await sql`DELETE FROM soda_flavors WHERE id = ${flavorId}`;
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ error: "Método no permitido." }, 405);
};

export const config: Config = {
  path: ["/api/admin/flavors", "/api/admin/flavors/:id"],
  method: ["GET", "POST", "PATCH", "DELETE"],
};
