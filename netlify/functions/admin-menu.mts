import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import { ensureSchema, getSql } from "./lib/db.mts";
import {
  jsonResponse,
  requireAdmin,
  sanitizeText,
  verifySameOrigin,
} from "./lib/security.mts";

const CreateItemSchema = z.object({
  name: z.string().min(2).max(80),
  category: z.enum(["burgers", "specials", "nuggets", "extras", "drinks"]),
  description: z.string().min(3).max(300),
  priceEur: z.number().min(0.5).max(200),
  imageUrl: z.string().min(3).max(300),
  badge: z.string().max(30).nullable().optional(),
  supportsToppings: z.boolean().optional().default(false),
  supportsFries: z.boolean().optional().default(false),
  requiresFlavor: z.boolean().optional().default(false),
  defaultProteins: z.array(z.string().max(60)).max(4).optional().default([]),
  available: z.boolean().optional().default(true),
});

const UpdateItemSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  category: z.enum(["burgers", "specials", "nuggets", "extras", "drinks"]).optional(),
  description: z.string().min(3).max(300).optional(),
  priceEur: z.number().min(0.5).max(200).optional(),
  imageUrl: z.string().min(3).max(300).optional(),
  badge: z.string().max(30).nullable().optional(),
  supportsToppings: z.boolean().optional(),
  supportsFries: z.boolean().optional(),
  requiresFlavor: z.boolean().optional(),
  defaultProteins: z.array(z.string().max(60)).max(4).optional(),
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
    const items = await sql`
      SELECT
        id,
        slug,
        name,
        category,
        description,
        price_eur::float AS "priceEur",
        image_url AS "imageUrl",
        badge,
        supports_toppings AS "supportsToppings",
        supports_fries AS "supportsFries",
        requires_flavor AS "requiresFlavor",
        default_proteins AS "defaultProteins",
        available,
        sort_order AS "sortOrder"
      FROM menu_items
      ORDER BY sort_order ASC, id ASC
    `;
    return jsonResponse({ items });
  }

  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: "Solicitud no autorizada." }, 403);
  }

  if (req.method === "POST") {
    const body = await req.json().catch(() => null);
    const parsed = CreateItemSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse({ error: "Revisa los datos del producto." }, 400);
    }

    const d = parsed.data;
    const baseSlug = sanitizeText(d.name, 48)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${baseSlug || "producto"}-${Date.now().toString().slice(-4)}`;

    const cleanProteins = (d.defaultProteins ?? [])
      .map((p) => sanitizeText(p, 60))
      .filter((p) => p.length > 0)
      .slice(0, 4);

    const created = await sql`
      INSERT INTO menu_items (
        slug, name, category, description, price_eur, image_url, badge, supports_toppings, supports_fries, requires_flavor, default_proteins, available, sort_order
      ) VALUES (
        ${slug},
        ${sanitizeText(d.name, 80)},
        ${d.category},
        ${sanitizeText(d.description, 300)},
        ${d.priceEur},
        ${sanitizeText(d.imageUrl, 300)},
        ${d.badge ? sanitizeText(d.badge, 30) : null},
        ${d.supportsToppings},
        ${d.supportsFries},
        ${d.requiresFlavor},
        ${cleanProteins},
        ${d.available},
        999
      )
      RETURNING
        id, slug, name, category, description, price_eur::float AS "priceEur",
        image_url AS "imageUrl", badge, supports_toppings AS "supportsToppings",
        supports_fries AS "supportsFries", requires_flavor AS "requiresFlavor",
        default_proteins AS "defaultProteins", available, sort_order AS "sortOrder"
    `;
    return jsonResponse({ item: created[0] }, 201);
  }

  const itemId = Number(context.params?.id);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return jsonResponse({ error: "Producto no encontrado." }, 400);
  }

  if (req.method === "PATCH") {
    const body = await req.json().catch(() => null);
    const parsed = UpdateItemSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse({ error: "Datos no válidos." }, 400);
    }

    const existingRows = await sql`SELECT * FROM menu_items WHERE id = ${itemId} LIMIT 1`;
    const cur = existingRows[0];
    if (!cur) {
      return jsonResponse({ error: "Producto no encontrado." }, 404);
    }

    const d = parsed.data;
    const cleanProteins =
      d.defaultProteins !== undefined
        ? d.defaultProteins
            .map((p) => sanitizeText(p, 60))
            .filter((p) => p.length > 0)
            .slice(0, 4)
        : cur.default_proteins ?? [];

    const updated = await sql`
      UPDATE menu_items
      SET
        name = ${d.name !== undefined ? sanitizeText(d.name, 80) : cur.name},
        category = ${d.category ?? cur.category},
        description = ${d.description !== undefined ? sanitizeText(d.description, 300) : cur.description},
        price_eur = ${d.priceEur ?? cur.price_eur},
        image_url = ${d.imageUrl !== undefined ? sanitizeText(d.imageUrl, 300) : cur.image_url},
        badge = ${d.badge !== undefined ? (d.badge ? sanitizeText(d.badge, 30) : null) : cur.badge},
        supports_toppings = ${d.supportsToppings ?? cur.supports_toppings},
        supports_fries = ${d.supportsFries ?? cur.supports_fries},
        requires_flavor = ${d.requiresFlavor ?? cur.requires_flavor},
        default_proteins = ${cleanProteins},
        available = ${d.available ?? cur.available},
        updated_at = NOW()
      WHERE id = ${itemId}
      RETURNING
        id, slug, name, category, description, price_eur::float AS "priceEur",
        image_url AS "imageUrl", badge, supports_toppings AS "supportsToppings",
        supports_fries AS "supportsFries", requires_flavor AS "requiresFlavor",
        default_proteins AS "defaultProteins", available, sort_order AS "sortOrder"
    `;
    return jsonResponse({ item: updated[0] });
  }

  if (req.method === "DELETE") {
    await sql`DELETE FROM menu_items WHERE id = ${itemId}`;
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ error: "Método no permitido." }, 405);
};

export const config: Config = {
  path: ["/api/admin/menu", "/api/admin/menu/:id"],
  method: ["GET", "POST", "PATCH", "DELETE"],
};
