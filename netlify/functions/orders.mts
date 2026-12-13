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

const PAYMENT_LABELS: Record<string, string> = {
  pago_movil: "Pago Móvil",
  binance: "Binance",
  bancolombia: "Bancolombia",
  zelle: "Zelle",
  efectivo: "Efectivo",
};

const OrderSchema = z.object({
  customerName: z.string().min(2).max(60),
  customerAddress: z.string().max(180).optional().default(""),
  deliveryType: z.enum(["delivery", "pickup", "dine_in"]),
  paymentMethod: z.enum([
    "pago_movil",
    "binance",
    "bancolombia",
    "zelle",
    "efectivo",
  ]),
  sessionId: z.string().max(64).optional(),
  deviceType: z.enum(["movil", "tablet", "computadora"]).optional(),
  website: z.string().max(0).optional(),
  items: z
    .array(
      z.object({
        menuItemId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(20),
        freeToppings: z.array(z.string().max(40)).max(2).optional().default([]),
        removedIngredients: z.array(z.string().max(50)).max(12).optional().default([]),
        selectedProteins: z.array(z.string().max(60)).max(4).optional().default([]),
        note: z.string().max(160).optional().default(""),
        flavor: z.string().max(60).optional().default(""),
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
  return `€ ${val.toFixed(2).replace(".", ",")}`;
}

function formatBs(val: number): string {
  const [intPart, decPart] = val.toFixed(2).split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Bs. ${grouped},${decPart}`;
}

function formatCop(val: number): string {
  const intStr = Math.round(val).toString();
  const grouped = intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `COP ${grouped}`;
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
        {
          error:
            "Has enviado varios pedidos seguidos. Espera unos minutos e intenta de nuevo.",
        },
        429
      );
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = OrderSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Revisa tu nombre, método de pago y productos antes de enviar." },
        400
      );
    }

    const {
      customerName,
      customerAddress,
      deliveryType,
      paymentMethod,
      items,
      sessionId,
      deviceType,
    } = parsed.data;
    const cleanName = sanitizeText(customerName, 60);
    if (cleanName.length < 2) {
      return jsonResponse(
        { error: "Escribe tu nombre para saber a quién entregarle." },
        400
      );
    }

    const cleanAddress =
      deliveryType === "dine_in" ? "" : sanitizeText(customerAddress, 180);
    if (deliveryType !== "dine_in" && cleanAddress.length < 3) {
      return jsonResponse({ error: "Escribe tu dirección." }, 400);
    }

    const settingsRows = await sql`
      SELECT
        store_open AS "storeOpen",
        closed_message AS "closedMessage",
        whatsapp_number AS "whatsappNumber",
        fries_service_price::float AS "friesServicePrice",
        rate_bs_eur::float AS "rateBsEur",
        rate_cop_eur::float AS "rateCopEur"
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
    const rateBsEur = Number(settings?.rateBsEur ?? 60);
    const rateCopEur = Number(settings?.rateCopEur ?? 4500);
    const whatsappNumber = String(settings?.whatsappNumber ?? "584247233577").replace(
      /\D/g,
      ""
    );

    const allMenuRows = await sql`
      SELECT
        id,
        name,
        category,
        price_eur::float AS "priceEur",
        supports_toppings AS "supportsToppings",
        supports_fries AS "supportsFries",
        requires_flavor AS "requiresFlavor",
        default_proteins AS "defaultProteins",
        available
      FROM menu_items
    `;
    const menuMap = new Map<number, (typeof allMenuRows)[number]>();
    for (const row of allMenuRows) {
      menuMap.set(Number(row.id), row);
    }

    const [activeFlavorRows, activeProteinRows, activeToppingRows] = await Promise.all([
      sql`SELECT name FROM soda_flavors WHERE available = TRUE`,
      sql`SELECT name FROM proteins WHERE available = TRUE`,
      sql`SELECT name FROM free_toppings WHERE available = TRUE`,
    ]);

    const activeFlavorsMap = new Map<string, string>();
    for (const f of activeFlavorRows) {
      const fName = String(f.name);
      activeFlavorsMap.set(fName.toLowerCase(), fName);
    }

    const activeProteinsMap = new Map<string, string>();
    for (const p of activeProteinRows) {
      const pName = String(p.name);
      activeProteinsMap.set(pName.toLowerCase(), pName);
    }

    const allowedToppingsMap = new Map<string, string>();
    for (const t of activeToppingRows) {
      const tName = String(t.name);
      allowedToppingsMap.set(tName.toLowerCase(), tName);
    }

    let orderTotalEur = 0;
    let orderTotalBs = 0;
    let orderTotalCop = 0;
    let totalCount = 0;

    interface BuiltLine {
      menuItemId: number;
      itemName: string;
      category: string;
      quantity: number;
      unitPriceEur: number;
      freeToppings: string[];
      removedIngredients: string[];
      selectedProteins: string[];
      note: string;
      flavor: string;
      withFries: boolean;
      friesPriceEur: number;
      extras: Array<{
        menuItemId: number;
        name: string;
        quantity: number;
        priceEur: number;
      }>;
      lineTotalEur: number;
      lineTotalBs: number;
      lineTotalCop: number;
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

      const defaultProteins: string[] = Array.isArray(dbItem.defaultProteins)
        ? dbItem.defaultProteins.map((p: unknown) => String(p))
        : [];
      let selectedProteins: string[] = [];
      if (defaultProteins.length > 0 && (reqItem.selectedProteins?.length ?? 0) > 0) {
        if (reqItem.selectedProteins.length !== defaultProteins.length) {
          return jsonResponse(
            { error: `Revisa las proteínas elegidas para ${dbItem.name}.` },
            400
          );
        }
        const normalizedProteins: string[] = [];
        for (let i = 0; i < defaultProteins.length; i += 1) {
          const cleanP = sanitizeText(reqItem.selectedProteins[i] ?? "", 60);
          const lowerP = cleanP.toLowerCase();
          if (lowerP === defaultProteins[i].toLowerCase()) {
            normalizedProteins.push(defaultProteins[i]);
          } else if (activeProteinsMap.has(lowerP)) {
            normalizedProteins.push(activeProteinsMap.get(lowerP)!);
          } else {
            return jsonResponse(
              { error: "Una de las proteínas elegidas ya no está disponible." },
              400
            );
          }
        }
        const hasSwap = normalizedProteins.some(
          (p, idx) => p.toLowerCase() !== defaultProteins[idx].toLowerCase()
        );
        if (hasSwap) {
          selectedProteins = normalizedProteins;
        }
      }

      let chosenFlavor = "";
      if (dbItem.requiresFlavor) {
        const cleanFlavor = sanitizeText(reqItem.flavor ?? "", 60);
        if (activeFlavorsMap.size > 0) {
          const matched = activeFlavorsMap.get(cleanFlavor.toLowerCase());
          if (!matched) {
            return jsonResponse(
              { error: `Elige un sabor disponible para ${dbItem.name}.` },
              400
            );
          }
          chosenFlavor = matched;
        } else {
          chosenFlavor = cleanFlavor;
        }
      }

      const unitPrice = Number(dbItem.priceEur);
      const validToppings = dbItem.supportsToppings
        ? Array.from(
            new Set(
              reqItem.freeToppings
                .map((t) => allowedToppingsMap.get(sanitizeText(t, 40).toLowerCase()) ?? "")
                .filter((t) => t.length > 0)
            )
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
          return jsonResponse(
            { error: "Uno de los adicionales elegidos no está disponible." },
            400
          );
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
      const lineBs = Number((lineTotal * rateBsEur).toFixed(2));
      const lineCop = Math.round(lineTotal * rateCopEur);

      orderTotalEur = Number((orderTotalEur + lineTotal).toFixed(2));
      orderTotalBs = Number((orderTotalBs + lineBs).toFixed(2));
      orderTotalCop += lineCop;
      totalCount += reqItem.quantity;

      builtLines.push({
        menuItemId: Number(dbItem.id),
        itemName: String(dbItem.name),
        category: String(dbItem.category),
        quantity: reqItem.quantity,
        unitPriceEur: unitPrice,
        freeToppings: validToppings,
        removedIngredients,
        selectedProteins,
        note: itemNote,
        flavor: chosenFlavor,
        withFries,
        friesPriceEur: friesUnitPrice,
        extras: builtExtras,
        lineTotalEur: lineTotal,
        lineTotalBs: lineBs,
        lineTotalCop: lineCop,
      });
    }

    const suffix = Math.random().toString(36).slice(2, 5).toUpperCase();
    const orderCode = `CRP-${Date.now().toString().slice(-4)}${suffix}`;

    const SERVICE_DISPLAY: Record<string, string> = {
      delivery: "🛵 *Servicio:* Delivery",
      pickup: "🛍️ *Servicio:* Pickup",
      dine_in: "🍽️ *Servicio:* Para comer en el lugar",
    };

    const linesText: string[] = ["🍔 *Mi pedido es:*", ""];

    for (const line of builtLines) {
      const flavorLabel = line.flavor ? ` - ${line.flavor}` : "";
      linesText.push(
        `• ${line.quantity}x *${line.itemName}${flavorLabel}* (${formatEur(line.lineTotalEur)})`
      );
      const details: string[] = [];
      if (line.selectedProteins.length > 0) {
        const label = line.selectedProteins.length === 1 ? "Proteína" : "Proteínas";
        details.push(`  ↳ ${label}: ${line.selectedProteins.join(", ")}`);
      }
      if (line.freeToppings.length > 0) {
        details.push(`  ↳ Gratis: ${line.freeToppings.join(", ")}`);
      }
      if (line.removedIngredients.length > 0) {
        details.push(`  ↳ Quitar: ${line.removedIngredients.join(", ")}`);
      }
      if (line.withFries) {
        details.push(`  ↳ + Papas fritas (${formatEur(line.friesPriceEur)})`);
      }
      for (const ex of line.extras) {
        details.push(
          `  ↳ + ${ex.quantity}x ${ex.name} (${formatEur(ex.priceEur * ex.quantity)})`
        );
      }
      if (line.note) {
        details.push(`  ↳ Nota: ${line.note}`);
      }
      if (details.length > 0) {
        linesText.push(...details, "");
      }
    }

    if (linesText[linesText.length - 1] !== "") {
      linesText.push("");
    }
    linesText.push(
      `💰 *Total:* ${formatEur(orderTotalEur)} | ${formatBs(orderTotalBs)} | ${formatCop(orderTotalCop)}`
    );
    linesText.push(`💳 *Pago:* ${PAYMENT_LABELS[paymentMethod]}`);
    linesText.push(SERVICE_DISPLAY[deliveryType]);

    if (deliveryType === "delivery") {
      linesText.push("📍 Envío mi ubicación.");
    }
    if (paymentMethod !== "efectivo") {
      linesText.push("📸 Envío mi comprobante.");
    }

    linesText.push("");
    linesText.push(`👤 *Nombre:* ${cleanName}`);
    if (cleanAddress) {
      linesText.push(`🏠 *Dirección:* ${cleanAddress}`);
    }

    const whatsappMessage = linesText.join("\n");

    const insertedOrder = await sql`
      INSERT INTO orders (
        order_code, customer_name, customer_address, delivery_type, payment_method, status,
        total_eur, rate_bs_eur, rate_cop_eur, total_bs, total_cop,
        items_count, whatsapp_message, ip_hash
      ) VALUES (
        ${orderCode}, ${cleanName}, ${cleanAddress}, ${deliveryType}, ${paymentMethod}, 'enviado',
        ${orderTotalEur}, ${rateBsEur}, ${rateCopEur}, ${orderTotalBs}, ${orderTotalCop},
        ${totalCount}, ${whatsappMessage}, ${ipHash}
      )
      RETURNING id, created_at AS "createdAt"
    `;

    const orderId = Number(insertedOrder[0].id);

    for (const line of builtLines) {
      await sql`
        INSERT INTO order_items (
          order_id, menu_item_id, item_name, category, quantity, unit_price_eur,
          free_toppings, removed_ingredients, selected_proteins, note, flavor, with_fries, fries_price_eur, extras_json, line_total_eur
        ) VALUES (
          ${orderId},
          ${line.menuItemId},
          ${line.itemName},
          ${line.category},
          ${line.quantity},
          ${line.unitPriceEur},
          ${line.freeToppings},
          ${line.removedIngredients},
          ${line.selectedProteins},
          ${line.note},
          ${line.flavor},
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
        paymentMethod,
        totalEur: orderTotalEur,
        totalBs: orderTotalBs,
        totalCop: orderTotalCop,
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
