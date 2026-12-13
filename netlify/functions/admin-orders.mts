import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import { ensureSchema, getSql } from "./lib/db.mts";
import {
  jsonResponse,
  requireAdmin,
  sanitizeText,
  verifySameOrigin,
} from "./lib/security.mts";

const StatusSchema = z.object({
  status: z.enum(["enviado", "en_preparacion", "completado", "cancelado"]),
});

export default async (req: Request, context: Context) => {
  const admin = requireAdmin(req);
  if (!admin) {
    return jsonResponse({ error: "Acceso restringido." }, 401);
  }

  await ensureSchema();
  const sql = getSql();

  if (req.method === "GET") {
    const url = new URL(req.url);
    const statusFilter = url.searchParams.get("status") || "all";
    const search = sanitizeText(url.searchParams.get("q") || "", 50).toLowerCase();

    const orders = await sql`
      SELECT
        o.id,
        o.order_code AS "orderCode",
        o.customer_name AS "customerName",
        o.customer_address AS "customerAddress",
        o.delivery_type AS "deliveryType",
        o.payment_method AS "paymentMethod",
        o.status,
        o.total_eur::float AS "totalEur",
        o.total_bs::float AS "totalBs",
        o.total_cop::float AS "totalCop",
        o.items_count AS "itemsCount",
        o.created_at AS "createdAt"
      FROM orders o
      WHERE (${statusFilter} = 'all' OR o.status = ${statusFilter})
        AND (
          ${search} = ''
          OR LOWER(o.customer_name) LIKE ${"%" + search + "%"}
          OR LOWER(o.customer_address) LIKE ${"%" + search + "%"}
          OR LOWER(o.order_code) LIKE ${"%" + search + "%"}
        )
      ORDER BY o.created_at DESC
      LIMIT 120
    `;

    const orderIds = orders.map((o) => Number(o.id));
    let itemsByOrder = new Map<number, unknown[]>();

    if (orderIds.length > 0) {
      const itemRows = await sql`
        SELECT
          order_id AS "orderId",
          item_name AS "itemName",
          quantity,
          free_toppings AS "freeToppings",
          removed_ingredients AS "removedIngredients",
          selected_proteins AS "selectedProteins",
          note,
          flavor,
          with_fries AS "withFries",
          extras_json AS "extras",
          line_total_eur::float AS "lineTotalEur"
        FROM order_items
        WHERE order_id = ANY(${orderIds})
        ORDER BY id ASC
      `;

      for (const row of itemRows) {
        const oid = Number(row.orderId);
        if (!itemsByOrder.has(oid)) itemsByOrder.set(oid, []);
        itemsByOrder.get(oid)!.push(row);
      }
    }

    return jsonResponse({
      orders: orders.map((o) => ({
        ...o,
        items: itemsByOrder.get(Number(o.id)) ?? [],
      })),
    });
  }

  if (req.method === "PATCH") {
    if (!verifySameOrigin(req)) {
      return jsonResponse({ error: "Solicitud no autorizada." }, 403);
    }

    const orderId = Number(context.params?.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return jsonResponse({ error: "Pedido no encontrado." }, 400);
    }

    const body = await req.json().catch(() => null);
    const parsed = StatusSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse({ error: "Estado no válido." }, 400);
    }

    const updated = await sql`
      UPDATE orders
      SET status = ${parsed.data.status}
      WHERE id = ${orderId}
      RETURNING id, status
    `;
    if (updated.length === 0) {
      return jsonResponse({ error: "Pedido no encontrado." }, 404);
    }

    return jsonResponse({ order: updated[0] });
  }

  return jsonResponse({ error: "Método no permitido." }, 405);
};

export const config: Config = {
  path: ["/api/admin/orders", "/api/admin/orders/:id"],
  method: ["GET", "PATCH"],
};
