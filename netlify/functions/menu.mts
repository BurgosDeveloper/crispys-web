import type { Config } from "@netlify/functions";
import { ensureSchema, FREE_TOPPINGS, getSql } from "./lib/db.mts";
import { jsonResponse } from "./lib/security.mts";

export default async (req: Request) => {
  if (req.method !== "GET") {
    return jsonResponse({ error: "Método no permitido." }, 405);
  }

  try {
    await ensureSchema();
    const sql = getSql();

    const [items, settingsRows, sodaFlavors, proteins, dbToppings] =
      await Promise.all([
        sql`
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
          WHERE available = TRUE
          ORDER BY sort_order ASC, id ASC
        `,
        sql`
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
        `,
        sql`
          SELECT
            id,
            name,
            available,
            sort_order AS "sortOrder"
          FROM soda_flavors
          WHERE available = TRUE
          ORDER BY sort_order ASC, id ASC
        `,
        sql`
          SELECT
            id,
            name,
            available,
            sort_order AS "sortOrder"
          FROM proteins
          WHERE available = TRUE
          ORDER BY sort_order ASC, id ASC
        `,
        sql`
          SELECT
            id,
            name,
            image_url AS "image",
            available,
            sort_order AS "sortOrder"
          FROM free_toppings
          WHERE available = TRUE
          ORDER BY sort_order ASC, id ASC
        `,
      ]);

    const settings = settingsRows[0] ?? {
      storeOpen: true,
      closedMessage: "Volvemos pronto con las brasas listas.",
      whatsappNumber: "584247233577",
      friesServicePrice: 2,
      announcementText: "2 adicionales gratis en todas tus hamburguesas",
      rateBsEur: 60,
      rateCopEur: 4500,
    };

    const freeToppings = dbToppings.length > 0 ? dbToppings : FREE_TOPPINGS;

    return jsonResponse(
      {
        items,
        settings,
        freeToppings,
        proteins,
        sodaFlavors,
      },
      200,
      {
        "Cache-Control": "public, max-age=10, stale-while-revalidate=60",
        "Netlify-CDN-Cache-Control": "public, s-maxage=15, stale-while-revalidate=120",
      }
    );
  } catch (err) {
    console.error("Error cargando menú:", err);
    return jsonResponse(
      { error: "No pudimos cargar el menú en este momento. Intenta de nuevo." },
      500
    );
  }
};

export const config: Config = {
  path: "/api/menu",
  method: ["GET"],
};
