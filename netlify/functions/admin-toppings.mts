import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import { ensureSchema, getSql } from "./lib/db.mts";
import {
  jsonResponse,
  requireAdmin,
  sanitizeText,
  verifySameOrigin,
} from "./lib/security.mts";

const CreateToppingSchema = z.object({
  name: z.string().min(2).max(60),
  image: z.string().max(300).optional().default(""),
  available: z.boolean().optional().default(true),
});

const UpdateToppingSchema = z.object({
  name: z.string().min(2).max(60).optional(),
  image: z.string().max(300).optional(),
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
    const toppings = await sql`
      SELECT
        id,
        name,
        image_url AS "image",
        available,
        sort_order AS "sortOrder"
      FROM free_toppings
      ORDER BY sort_order ASC, id ASC
    `;
    return jsonResponse({ toppings });
  }

  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: "Solicitud no autorizada." }, 403);
  }

  if (req.method === "POST") {
    const body = await req.json().catch(() => null);
    const parsed = CreateToppingSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse({ error: "Escribe un nombre válido para el ingrediente." }, 400);
    }

    const cleanName = sanitizeText(parsed.data.name, 60);
    if (cleanName.length < 2) {
      return jsonResponse({ error: "El nombre del ingrediente es muy corto." }, 400);
    }

    const existing = await sql`
      SELECT id FROM free_toppings WHERE LOWER(name) = LOWER(${cleanName}) LIMIT 1
    `;
    if (existing.length > 0) {
      return jsonResponse({ error: "Ese ingrediente ya existe en tu lista." }, 409);
    }

    const maxRow = await sql`SELECT COALESCE(MAX(sort_order), 0)::int AS max_sort FROM free_toppings`;
    const nextSort = Number(maxRow[0]?.max_sort ?? 0) + 1;

    const created = await sql`
      INSERT INTO free_toppings (name, image_url, available, sort_order)
      VALUES (${cleanName}, ${sanitizeText(parsed.data.image || "", 300)}, ${parsed.data.available}, ${nextSort})
      RETURNING id, name, image_url AS "image", available, sort_order AS "sortOrder"
    `;
    return jsonResponse({ topping: created[0] }, 201);
  }

  const toppingId = Number(context.params?.id);
  if (!Number.isInteger(toppingId) || toppingId <= 0) {
    return jsonResponse({ error: "Ingrediente no encontrado." }, 400);
  }

  if (req.method === "PATCH") {
    const body = await req.json().catch(() => null);
    const parsed = UpdateToppingSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse({ error: "Datos no válidos." }, 400);
    }

    const curRows = await sql`SELECT * FROM free_toppings WHERE id = ${toppingId} LIMIT 1`;
    const cur = curRows[0];
    if (!cur) {
      return jsonResponse({ error: "Ingrediente no encontrado." }, 404);
    }

    const nextName =
      parsed.data.name !== undefined ? sanitizeText(parsed.data.name, 60) : cur.name;
    const nextImage =
      parsed.data.image !== undefined
        ? sanitizeText(parsed.data.image, 300)
        : cur.image_url;

    const updated = await sql`
      UPDATE free_toppings
      SET
        name = ${nextName},
        image_url = ${nextImage},
        available = ${parsed.data.available ?? cur.available},
        updated_at = NOW()
      WHERE id = ${toppingId}
      RETURNING id, name, image_url AS "image", available, sort_order AS "sortOrder"
    `;
    return jsonResponse({ topping: updated[0] });
  }

  if (req.method === "DELETE") {
    await sql`DELETE FROM free_toppings WHERE id = ${toppingId}`;
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ error: "Método no permitido." }, 405);
};

export const config: Config = {
  path: ["/api/admin/toppings", "/api/admin/toppings/:id"],
  method: ["GET", "POST", "PATCH", "DELETE"],
};
