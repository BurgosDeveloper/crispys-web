import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import { ensureSchema, getSql } from "./lib/db.mts";
import {
  checkRateLimit,
  getClientIp,
  hashIp,
  jsonResponse,
  sanitizeText,
} from "./lib/security.mts";

const TrackSchema = z.object({
  eventType: z.enum(["page_view", "item_view", "add_to_cart", "open_cart"]),
  itemSlug: z.string().max(64).optional(),
  sessionId: z.string().max(64).optional(),
  deviceType: z.enum(["movil", "tablet", "computadora"]).optional(),
});

export default async (req: Request, context: Context) => {
  if (req.method !== "POST") {
    return jsonResponse({ ok: false }, 405);
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const ipHash = hashIp(getClientIp(req, context));

    const allowed = await checkRateLimit(sql, `track:${ipHash}`, 150, 300);
    if (!allowed) {
      return jsonResponse({ ok: true });
    }

    const body = await req.json().catch(() => null);
    const parsed = TrackSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse({ ok: false }, 400);
    }

    const { eventType, itemSlug, sessionId, deviceType } = parsed.data;
    await sql`
      INSERT INTO site_events (event_type, item_slug, session_id, device_type, ip_hash)
      VALUES (
        ${eventType},
        ${itemSlug ? sanitizeText(itemSlug, 64) : null},
        ${sessionId ? sanitizeText(sessionId, 64) : null},
        ${deviceType || null},
        ${ipHash}
      )
    `;

    return jsonResponse({ ok: true });
  } catch {
    return jsonResponse({ ok: false }, 200);
  }
};

export const config: Config = {
  path: "/api/track",
  method: ["POST"],
};
