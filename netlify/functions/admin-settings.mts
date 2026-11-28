import type { Config } from "@netlify/functions";
import { z } from "zod";
import { ensureSchema, getSql } from "./lib/db.mts";
import {
  jsonResponse,
  requireAdmin,
  sanitizeText,
  verifySameOrigin,
} from "./lib/security.mts";

const SettingsSchema = z.object({
  storeOpen: z.boolean().optional(),
  closedMessage: z.string().min(4).max(240).optional(),
  whatsappNumber: z
    .string()
    .regex(/^\d{8,16}$/)
    .optional(),
  friesServicePrice: z.number().min(0).max(20).optional(),
  announcementText: z.string().max(180).optional(),
  rateBsEur: z.number().positive().max(100000).optional(),
  rateCopEur: z.number().positive().max(1000000).optional(),
});

export default async (req: Request) => {
  const admin = requireAdmin(req);
  if (!admin) {
    return jsonResponse({ error: "Acceso restringido." }, 401);
  }

  await ensureSchema();
  const sql = getSql();

  if (req.method === "GET") {
    const rows = await sql`
      SELECT
        store_open AS "storeOpen",
        closed_message AS "closedMessage",
        whatsapp_number AS "whatsappNumber",
        fries_service_price::float AS "friesServicePrice",
        announcement_text AS "announcementText",
        rate_bs_eur::float AS "rateBsEur",
        rate_cop_eur::float AS "rateCopEur"
      FROM store_settings
      WHERE id = 1
    `;
    return jsonResponse({ settings: rows[0] });
  }

  if (req.method === "PATCH") {
    if (!verifySameOrigin(req)) {
      return jsonResponse({ error: "Solicitud no autorizada." }, 403);
    }

    const body = await req.json().catch(() => null);
    const parsed = SettingsSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse({ error: "Revisa los datos ingresados." }, 400);
    }

    const curRows = await sql`SELECT * FROM store_settings WHERE id = 1`;
    const cur = curRows[0];
    const d = parsed.data;

    const updated = await sql`
      UPDATE store_settings
      SET
        store_open = ${d.storeOpen ?? cur.store_open},
        closed_message = ${d.closedMessage !== undefined ? sanitizeText(d.closedMessage, 240) : cur.closed_message},
        whatsapp_number = ${d.whatsappNumber ?? cur.whatsapp_number},
        fries_service_price = ${d.friesServicePrice ?? cur.fries_service_price},
        announcement_text = ${d.announcementText !== undefined ? sanitizeText(d.announcementText, 180) : cur.announcement_text},
        rate_bs_eur = ${d.rateBsEur ?? cur.rate_bs_eur},
        rate_cop_eur = ${d.rateCopEur ?? cur.rate_cop_eur},
        updated_at = NOW()
      WHERE id = 1
      RETURNING
        store_open AS "storeOpen",
        closed_message AS "closedMessage",
        whatsapp_number AS "whatsappNumber",
        fries_service_price::float AS "friesServicePrice",
        announcement_text AS "announcementText",
        rate_bs_eur::float AS "rateBsEur",
        rate_cop_eur::float AS "rateCopEur"
    `;

    return jsonResponse({ settings: updated[0] });
  }

  return jsonResponse({ error: "Método no permitido." }, 405);
};

export const config: Config = {
  path: "/api/admin/settings",
  method: ["GET", "PATCH"],
};
