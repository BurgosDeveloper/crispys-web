import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import { ensureSchema, FREE_TOPPINGS, getSql } from "./lib/db.mts";
import {
  checkRateLimit,
  getClientIp,
  hashIp,
  jsonResponse,
  sanitizeText,
} from "./lib/security.mts";

const ALLOWED_TOPPINGS = new Set(FREE_TOPPINGS.map((t) => t.name));

const OrderSchema = z.object({
  customerName: z.string().min(2).max(60),
  deliveryType: z.enum(["delivery", "pickup"]),
  sessionId: z.string().max(64).optional(),
  deviceType: z.enum(["movil", "tablet", "computadora"]).optional(),
  website: z.string().max(0).optional(), // campo invisible anti-bots
  items: z
    .array(
      z.object({
        menuItemId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(20),
        freeToppings: z.array(z.string().max(40)).max(2).optional().default([]),
        removedIngredients: z.array(z.string().max(50)).max(12).optional().default([]),
        note: z.string().max(160).optional().default(""),
        withFries: z.boolean().optional().default(false),
        extras: z
          .array(
            z.object({
              menuItemId: z.number().int().positive(),
              quantity: z.number().int().min(1).max(10),
            })
          )
          .max(10)
          .optional()
          .default([]),
      })
    )
    .min(1)
    .max(40),
});

function formatEur(val: number): string {
  return val.toFixed(2).replace(".", ",") + "€";
}

export default async (req: Request, context: Context) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Método no permitido." }, 405);
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const ipHash = hashIp(getClientIp(req, context));

    const allowed = await checkRateLimit(sql, `order:${ipHash}`, 12, 600);
    if (!allowed) {
      return jsonResponse(
        { error: "Has enviado varios pedidos seguidos. Espera unos minutos e intenta de nuevo." },
        429
      );
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = OrderSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Revisa tu nombre y los productos elegidos antes de enviar." },
        400
      );
    }

    const { customerName, deliveryType, items, sessionId, deviceType } = parsed.data;
    const cleanName = sanitizeText(customerName, 60);
    if (cleanName.length < 2) {
      return jsonResponse({ error: "Escribe tu nombre para saber a quién entregarle." }, 400);
    }

    const settingsRows = await sql`
      SELECT
        store_open AS "storeOpen",
        closed_message AS "closedMessage",
        whatsapp_number AS "whatsappNumber",
        fries_service_price::float AS "friesServicePrice"
      FROM store_settings
      WHERE id = 1
    `;
    const settings = settingsRows[0];
    if (settings && !settings.storeOpen) {
      return jsonResponse(
        { error: settings.closedMessage || "En este momento estamos cerrados." },
        409
      );
    }

    const friesPriceSetting = Number(settings?.friesServicePrice ?? 2);
    const whatsappNumber = String(settings?.whatsappNumber ?? "584247233577").replace(/\D/g, "");

    const allMenuRows = await sql`
      SELECT
        id,
        name,
        category,
        price_eur::float AS "priceEur",
        supports_toppings AS "supportsToppings",
        supports_fries AS "supportsFries",
        available
      FROM menu_items
    `;
    const menuMap = new Map<number, (typeof allMenuRows)[number]>();
    for (const row of allMenuRows) {
      menuMap.set(Number(row.id), row);
    }

    let orderTotal = 0;
    let totalCount = 0;

    interface BuiltLine {
      menuItemId: number;
      itemName: string;
      category: string;
      quantity: number;
      unitPriceEur: number;
      freeToppings: string[];
      removedIngredients: string[];
      note: string;
      withFries: boolean;
      friesPriceEur: number;
      extras: Array<{ menuItemId: number; name: string; quantity: number; priceEur: number }>;
      lineTotalEur: number;
    }

    const builtLines: BuiltLine[] = [];

    for (const reqItem of items) {
      const dbItem = menuMap.get(reqItem.menuItemId);
      if (!dbItem || !dbItem.available) {
        return jsonResponse(
          { error: "Uno de los productos elegidos ya no está disponible." },
          400
        );
      }

      const unitPrice = Number(dbItem.priceEur);
      const validToppings = dbItem.supportsToppings
        ? Array.from(
            new Set(reqItem.freeToppings.filter((t) => ALLOWED_TOPPINGS.has(t)))
          ).slice(0, 2)
        : [];
      const removedIngredients = Array.from(
        new Set(
          (reqItem.removedIngredients ?? [])
            .map((r) => sanitizeText(r, 50))
            .filter((r) => r.length > 0)
        )
      ).slice(0, 12);
      const itemNote = sanitizeText(reqItem.note ?? "", 160);
      const withFries = Boolean(dbItem.supportsFries && reqItem.withFries);
      const friesUnitPrice = withFries ? friesPriceSetting : 0;

      const builtExtras: BuiltLine["extras"] = [];
      let extrasUnitSum = 0;
      for (const ex of reqItem.extras) {
        const dbEx = menuMap.get(ex.menuItemId);
        if (!dbEx || dbEx.category !== "extras" || !dbEx.available) {
          return jsonResponse({ error: "Uno de los adicionales elegidos no está disponible." }, 400);
        }
        const exPrice = Number(dbEx.priceEur);
        extrasUnitSum += exPrice * ex.quantity;
        builtExtras.push({
          menuItemId: Number(dbEx.id),
          name: String(dbEx.name),
          quantity: ex.quantity,
          priceEur: exPrice,
        });
      }

      const singleUnitTotal = unitPrice + friesUnitPrice + extrasUnitSum;
      const lineTotal = Number((singleUnitTotal * reqItem.quantity).toFixed(2));
      orderTotal = Number((orderTotal + lineTotal).toFixed(2));
      totalCount += reqItem.quantity;

      builtLines.push({
        menuItemId: Number(dbItem.id),
        itemName: String(dbItem.name),
        category: String(dbItem.category),
        quantity: reqItem.quantity,
        unitPriceEur: unitPrice,
        freeToppings: validToppings,
        removedIngredients,
        note: itemNote,
        withFries,
        friesPriceEur: friesUnitPrice,
        extras: builtExtras,
        lineTotalEur: lineTotal,
      });
    }

    const suffix = Math.random().toString(36).slice(2, 5).toUpperCase();
    const orderCode = `CRP-${Date.now().toString().slice(-4)}${suffix}`;

    const linesText: string[] = [
      `🍔 *NUEVO PEDIDO CRISPYS* (${orderCode})`,
      `👤 *Nombre:* ${cleanName}`,
      `🛵 *Entrega:* ${
        deliveryType === "delivery"
          ? "Delivery (Envío mi ubicación ahora mismo 📍)"
          : "Retiro en el local"
      }`,
      "",
      "*Tu pedido:*",
    ];

    for (const line of builtLines) {
      linesText.push(`• ${line.quantity}x *${line.itemName}* — ${formatEur(line.lineTotalEur)}`);
      if (line.freeToppings.length > 0) {
        linesText.push(`   ↳ Gratis: ${line.freeToppings.join(", ")}`);
      }
      if (line.removedIngredients.length > 0) {
        linesText.push(`   ↳ Sin: ${line.removedIngredients.join(", ")}`);
      }
      if (line.withFries) {
        linesText.push(`   ↳ + Servicio de papas fritas (+${formatEur(line.friesPriceEur)})`);
      }
      for (const ex of line.extras) {
        linesText.push(`   ↳ + ${ex.quantity}x ${ex.name} (+${formatEur(ex.priceEur * ex.quantity)})`);
      }
      if (line.note) {
        linesText.push(`   ↳ Nota: ${line.note}`);
      }
    }

    linesText.push("");
    linesText.push(`💰 *Total del pedido: ${formatEur(orderTotal)}*`);
    if (deliveryType === "delivery") {
      linesText.push("📍 *Ahora te comparto mi ubicación para calcular el delivery y me envías los datos de pago.*");
    } else {
      linesText.push("💳 *Quedo atento por aquí para los datos de pago y retirar.*");
    }

    const whatsappMessage = linesText.join("\n");

    const insertedOrder = await sql`
      INSERT INTO orders (
        order_code, customer_name, delivery_type, status, total_eur, items_count, whatsapp_message, ip_hash
      ) VALUES (
        ${orderCode}, ${cleanName}, ${deliveryType}, 'enviado', ${orderTotal}, ${totalCount}, ${whatsappMessage}, ${ipHash}
      )
      RETURNING id, created_at AS "createdAt"
    `;

    const orderId = Number(insertedOrder[0].id);

    for (const line of builtLines) {
      await sql`
        INSERT INTO order_items (
          order_id, menu_item_id, item_name, category, quantity, unit_price_eur,
          free_toppings, removed_ingredients, note, with_fries, fries_price_eur, extras_json, line_total_eur
        ) VALUES (
          ${orderId},
          ${line.menuItemId},
          ${line.itemName},
          ${line.category},
          ${line.quantity},
          ${line.unitPriceEur},
          ${line.freeToppings},
          ${line.removedIngredients},
          ${line.note},
          ${line.withFries},
          ${line.friesPriceEur},
          ${JSON.stringify(line.extras)}::jsonb,
          ${line.lineTotalEur}
        )
      `;
    }

    await sql`
      INSERT INTO site_events (event_type, session_id, device_type, ip_hash)
      VALUES ('whatsapp_click', ${sanitizeText(sessionId || "", 64) || null}, ${deviceType || null}, ${ipHash})
    `;

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      whatsappMessage
    )}`;

    return jsonResponse(
      {
        orderCode,
        totalEur: orderTotal,
        whatsappUrl,
        whatsappMessage,
      },
      201
    );
  } catch (err) {
    console.error("Error creando pedido:", err);
    return jsonResponse(
      { error: "Tuvimos un problema guardando tu pedido. Intenta nuevamente." },
      500
    );
  }
};

export const config: Config = {
  path: "/api/orders",
  method: ["POST"],
};
