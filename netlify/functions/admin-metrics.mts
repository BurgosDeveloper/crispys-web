import type { Config } from "@netlify/functions";
import { ensureSchema, getSql } from "./lib/db.mts";
import { jsonResponse, requireAdmin } from "./lib/security.mts";

function getStartDate(range: string): string {
  const now = new Date();
  if (range === "today") {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    return start.toISOString();
  }
  if (range === "7d") {
    return new Date(now.getTime() - 7 * 86400_000).toISOString();
  }
  if (range === "30d") {
    return new Date(now.getTime() - 30 * 86400_000).toISOString();
  }
  return "1970-01-01T00:00:00.000Z";
}

export default async (req: Request) => {
  if (req.method !== "GET") {
    return jsonResponse({ error: "Método no permitido." }, 405);
  }

  const admin = requireAdmin(req);
  if (!admin) {
    return jsonResponse({ error: "Acceso restringido." }, 401);
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const url = new URL(req.url);
    const range = url.searchParams.get("range") || "7d";
    const startIso = getStartDate(range);

    const [
      kpiRows,
      dailyRows,
      hourlyRows,
      deliveryRows,
      topProductsRows,
      funnelRows,
      mostViewedRows,
      deviceRows,
      toppingRows,
      friesStatsRows,
      paymentRows,
    ] = await Promise.all([
      sql`
        SELECT
          COALESCE(SUM(CASE WHEN status <> 'cancelado' THEN total_eur ELSE 0 END), 0)::float AS "ventasEstimadasEur",
          COUNT(*)::int AS "pedidosTotales",
          COUNT(*) FILTER (WHERE status = 'completado')::int AS "pedidosCompletados",
          COUNT(*) FILTER (WHERE status = 'cancelado')::int AS "pedidosCancelados",
          COALESCE(AVG(CASE WHEN status <> 'cancelado' THEN total_eur END), 0)::float AS "ticketPromedioEur"
        FROM orders
        WHERE created_at >= ${startIso}::timestamptz
      `,
      sql`
        SELECT
          TO_CHAR(created_at AT TIME ZONE 'America/Caracas', 'DD/MM') AS "fecha",
          DATE_TRUNC('day', created_at AT TIME ZONE 'America/Caracas') AS "diaOrden",
          COALESCE(SUM(CASE WHEN status <> 'cancelado' THEN total_eur ELSE 0 END), 0)::float AS "ventas",
          COUNT(*)::int AS "pedidos"
        FROM orders
        WHERE created_at >= ${startIso}::timestamptz
        GROUP BY 1, 2
        ORDER BY 2 ASC
      `,
      sql`
        SELECT
          EXTRACT(HOUR FROM created_at AT TIME ZONE 'America/Caracas')::int AS "hora",
          COUNT(*)::int AS "pedidos"
        FROM orders
        WHERE created_at >= ${startIso}::timestamptz AND status <> 'cancelado'
        GROUP BY 1
        ORDER BY 1 ASC
      `,
      sql`
        SELECT
          delivery_type AS "tipo",
          COUNT(*)::int AS "cantidad",
          COALESCE(SUM(total_eur), 0)::float AS "ventas"
        FROM orders
        WHERE created_at >= ${startIso}::timestamptz AND status <> 'cancelado'
        GROUP BY 1
      `,
      sql`
        SELECT
          oi.item_name AS "nombre",
          SUM(oi.quantity)::int AS "unidades",
          COALESCE(SUM(oi.line_total_eur), 0)::float AS "ingresos"
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        WHERE o.created_at >= ${startIso}::timestamptz AND o.status <> 'cancelado'
        GROUP BY oi.item_name
        ORDER BY 2 DESC, 3 DESC
        LIMIT 8
      `,
      sql`
        SELECT
          COUNT(DISTINCT COALESCE(session_id, id::text)) FILTER (WHERE event_type = 'page_view')::int AS "visitas",
          COUNT(DISTINCT COALESCE(session_id, id::text)) FILTER (WHERE event_type = 'add_to_cart')::int AS "armaron",
          COUNT(DISTINCT COALESCE(session_id, id::text)) FILTER (WHERE event_type = 'whatsapp_click')::int AS "enviaron"
        FROM site_events
        WHERE created_at >= ${startIso}::timestamptz
      `,
      sql`
        SELECT
          COALESCE(m.name, se.item_slug) AS "nombre",
          COUNT(*)::int AS "vistas"
        FROM site_events se
        LEFT JOIN menu_items m ON m.slug = se.item_slug
        WHERE se.event_type = 'item_view'
          AND se.item_slug IS NOT NULL
          AND se.created_at >= ${startIso}::timestamptz
        GROUP BY 1
        ORDER BY 2 DESC
        LIMIT 6
      `,
      sql`
        SELECT
          COALESCE(device_type, 'movil') AS "dispositivo",
          COUNT(*)::int AS "cantidad"
        FROM site_events
        WHERE event_type = 'page_view' AND created_at >= ${startIso}::timestamptz
        GROUP BY 1
      `,
      sql`
        SELECT
          topping AS "nombre",
          COUNT(*)::int AS "veces"
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id,
        LATERAL UNNEST(oi.free_toppings) AS topping
        WHERE o.created_at >= ${startIso}::timestamptz AND o.status <> 'cancelado'
        GROUP BY 1
        ORDER BY 2 DESC
      `,
      sql`
        SELECT
          COUNT(*) FILTER (WHERE oi.category IN ('burgers', 'specials'))::int AS "totalBurgers",
          COUNT(*) FILTER (WHERE oi.category IN ('burgers', 'specials') AND oi.with_fries)::int AS "conPapas"
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        WHERE o.created_at >= ${startIso}::timestamptz AND o.status <> 'cancelado'
      `,
      sql`
        SELECT
          COALESCE(payment_method, 'efectivo') AS "metodo",
          COUNT(*)::int AS "cantidad",
          COALESCE(SUM(total_eur), 0)::float AS "ventas"
        FROM orders
        WHERE created_at >= ${startIso}::timestamptz AND status <> 'cancelado'
        GROUP BY 1
        ORDER BY 2 DESC
      `,
    ]);

    const kpi = kpiRows[0] ?? {
      ventasEstimadasEur: 0,
      pedidosTotales: 0,
      pedidosCompletados: 0,
      pedidosCancelados: 0,
      ticketPromedioEur: 0,
    };

    const funnel = funnelRows[0] ?? { visitas: 0, armaron: 0, enviaron: 0 };
    const visitasUnicas = Number(funnel.visitas ?? 0);
    const pedidosTotales = Number(kpi.pedidosTotales ?? 0);
    const tasaConversionPct =
      visitasUnicas > 0 ? Number(((pedidosTotales / visitasUnicas) * 100).toFixed(1)) : 0;

    const totalBurgers = Number(friesStatsRows[0]?.totalBurgers ?? 0);
    const conPapas = Number(friesStatsRows[0]?.conPapas ?? 0);
    const porcentajeConPapas =
      totalBurgers > 0 ? Math.round((conPapas / totalBurgers) * 100) : 0;

    return jsonResponse({
      range,
      kpis: {
        ventasEstimadasEur: Number(kpi.ventasEstimadasEur ?? 0),
        pedidosTotales,
        pedidosCompletados: Number(kpi.pedidosCompletados ?? 0),
        pedidosCancelados: Number(kpi.pedidosCancelados ?? 0),
        ticketPromedioEur: Number(Number(kpi.ticketPromedioEur ?? 0).toFixed(2)),
        visitasUnicas,
        tasaConversionPct,
        productoEstrella: topProductsRows[0]?.nombre ?? "Sin pedidos aún",
        porcentajeConPapas,
      },
      ventasPorDia: dailyRows.map((r) => ({
        fecha: r.fecha,
        ventas: Number(r.ventas),
        pedidos: Number(r.pedidos),
      })),
      pedidosPorHora: hourlyRows.map((r) => ({
        hora: `${String(r.hora).padStart(2, "0")}:00`,
        pedidos: Number(r.pedidos),
      })),
      entregaDistribucion: deliveryRows.map((r) => ({
        tipo:
          r.tipo === "delivery"
            ? "Delivery"
            : r.tipo === "dine_in"
              ? "Comer en local"
              : "Pickup",
        cantidad: Number(r.cantidad),
        ventas: Number(r.ventas),
      })),
      topProductos: topProductsRows,
      embudo: [
        { paso: "Visitaron el menú", cantidad: visitasUnicas },
        { paso: "Armaron su pedido", cantidad: Number(funnel.armaron ?? 0) },
        { paso: "Enviaron a WhatsApp", cantidad: Number(funnel.enviaron ?? 0) },
      ],
      masVistos: mostViewedRows,
      dispositivos: deviceRows.map((r) => ({
        dispositivo:
          r.dispositivo === "movil"
            ? "Celular"
            : r.dispositivo === "tablet"
            ? "Tablet"
            : "Computadora",
        cantidad: Number(r.cantidad),
      })),
      toppingsFavoritos: toppingRows,
      metodosPago: paymentRows.map((r) => ({
        metodo:
          r.metodo === "pago_movil"
            ? "Pago Móvil"
            : r.metodo === "binance"
            ? "Binance"
            : r.metodo === "bancolombia"
            ? "Bancolombia"
            : r.metodo === "zelle"
            ? "Zelle"
            : "Efectivo",
        cantidad: Number(r.cantidad),
        ventas: Number(r.ventas),
      })),
    });
  } catch (err) {
    console.error("Error en métricas:", err);
    return jsonResponse({ error: "No pudimos cargar las métricas." }, 500);
  }
};

export const config: Config = {
  path: "/api/admin/metrics",
  method: ["GET"],
};
