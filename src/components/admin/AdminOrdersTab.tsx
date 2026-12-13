import { useCallback, useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import { formatBs, formatCop, formatEurDecimals } from "../../utils/format";
import { getPaymentMethodInfo } from "../../utils/payments";
import type { PaymentMethod } from "../../types";

interface OrderRow {
  id: number;
  orderCode: string;
  customerName: string;
  customerAddress?: string;
  deliveryType: "delivery" | "pickup" | "dine_in";
  paymentMethod?: PaymentMethod;
  status: "enviado" | "en_preparacion" | "completado" | "cancelado";
  totalEur: number;
  totalBs?: number;
  totalCop?: number;
  itemsCount: number;
  createdAt: string;
  items: Array<{
    itemName: string;
    quantity: number;
    freeToppings: string[];
    removedIngredients?: string[];
    selectedProteins?: string[];
    note?: string;
    flavor?: string;
    withFries: boolean;
    extras: Array<{ name: string; quantity: number }>;
    lineTotalEur: number;
  }>;
}

const SERVICE_LABELS: Record<OrderRow["deliveryType"], string> = {
  delivery: "Delivery",
  pickup: "Pickup",
  dine_in: "Comer en local",
};

const STATUS_LABELS: Record<OrderRow["status"], { label: string; style: string }> = {
  enviado: {
    label: "Nuevo",
    style: "bg-[#E8A824]/20 text-[#F2B93B] border-[#E8A824]/40",
  },
  en_preparacion: {
    label: "En cocina",
    style: "bg-sky-500/20 text-sky-300 border-sky-400/40",
  },
  completado: {
    label: "Entregado",
    style: "bg-[#1E9B56]/25 text-[#7AE5A6] border-[#1E9B56]/45",
  },
  cancelado: {
    label: "Cancelado",
    style: "bg-red-500/20 text-red-300 border-red-400/40",
  },
};

export function AdminOrdersTab() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (query.trim()) params.set("q", query.trim());

    fetch(`/api/admin/orders?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => setOrders(d.orders ?? []))
      .finally(() => setLoading(false));
  }, [statusFilter, query]);

  useEffect(() => {
    const timer = setTimeout(loadOrders, 180);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const changeStatus = async (id: number, status: OrderRow["status"]) => {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status } : o))
      );
    }
  };

  const downloadCsv = () => {
    const header = ["Codigo", "Cliente", "Direccion", "Entrega", "Pago", "Estado", "Total EUR", "Total Bs", "Total COP", "Fecha"];
    const rows = orders.map((o) => [
      o.orderCode,
      `"${o.customerName.replace(/"/g, '""')}"`,
      `"${(o.customerAddress ?? "").replace(/"/g, '""')}"`,
      SERVICE_LABELS[o.deliveryType] ?? o.deliveryType,
      getPaymentMethodInfo(o.paymentMethod ?? "efectivo").label,
      STATUS_LABELS[o.status].label,
      o.totalEur.toFixed(2),
      (o.totalBs ?? 0).toFixed(2),
      Math.round(o.totalCop ?? 0).toString(),
      new Date(o.createdAt).toLocaleString("es-VE"),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pedidos-crispys.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F4F1EA]">
            Historial de pedidos
          </h2>
          <p className="text-xs text-[#C9C3B8]">
            Marca cada pedido según avance en la cocina
          </p>
        </div>

        <button
          type="button"
          onClick={downloadCsv}
          className="clay-chip inline-flex cursor-pointer items-center gap-2 self-start rounded-2xl px-4 py-2.5 text-xs font-semibold text-[#F4F1EA] hover:bg-white/10"
        >
          <Download className="h-4 w-4 text-[#E8A824]" />
          Descargar lista para Excel
        </button>
      </div>

      {/* Filtros y búsqueda */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="clay-glass-soft flex flex-1 items-center gap-2 rounded-2xl px-3.5 py-2.5">
          <Search className="h-4 w-4 text-[#E8A824]" />
          <input
            type="text"
            placeholder="Buscar por nombre del cliente o código..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-[#F4F1EA] placeholder-[#C9C3B8]/50 focus:outline-none"
          />
        </div>

        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {[
            { key: "all", label: "Todos" },
            { key: "enviado", label: "Nuevos" },
            { key: "en_preparacion", label: "En cocina" },
            { key: "completado", label: "Entregados" },
            { key: "cancelado", label: "Cancelados" },
          ].map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setStatusFilter(f.key)}
              className={`shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold ${
                statusFilter === f.key
                  ? "clay-chip-active"
                  : "clay-chip text-[#C9C3B8]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="clay-glass-card h-28 rounded-3xl p-4">
              <div className="skeleton-shimmer h-full rounded-2xl" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="clay-glass-card rounded-3xl p-10 text-center">
          <p className="font-display text-lg font-bold text-[#F4F1EA]">
            No hay pedidos en esta lista todavía
          </p>
          <p className="mt-1 text-xs text-[#C9C3B8]">
            Cuando alguien envíe un pedido por WhatsApp aparecerá aquí al instante.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="clay-glass-card rounded-3xl p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-bold text-[#F4F1EA]">
                      {order.customerName}
                    </span>
                    <span className="clay-chip rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[#E8A824]">
                      {order.orderCode}
                    </span>
                    <span className="clay-chip rounded-full px-2.5 py-0.5 text-[11px] text-[#C9C3B8]">
                      {SERVICE_LABELS[order.deliveryType] ?? order.deliveryType}
                    </span>
                    <span className="clay-chip rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[#7AE5A6]">
                      {getPaymentMethodInfo(order.paymentMethod ?? "efectivo").shortLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#C9C3B8]">
                    {new Date(order.createdAt).toLocaleString("es-VE")}
                  </p>
                  {order.customerAddress ? (
                    <p className="mt-1 text-xs font-medium text-[#E8A824]">
                      📍 {order.customerAddress}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="mr-2 text-right">
                    <p className="font-display text-lg font-bold text-[#E8A824]">
                      {formatEurDecimals(order.totalEur)}
                    </p>
                    {(order.totalBs || order.totalCop) ? (
                      <p className="text-[11px] text-[#C9C3B8]">
                        {formatBs(order.totalBs ?? 0)} · {formatCop(order.totalCop ?? 0)}
                      </p>
                    ) : null}
                  </div>
                  {(
                    Object.keys(STATUS_LABELS) as Array<OrderRow["status"]>
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => changeStatus(order.id, st)}
                      className={`cursor-pointer rounded-xl border px-2.5 py-1 text-xs font-semibold transition-all ${
                        order.status === st
                          ? STATUS_LABELS[st].style
                          : "border-white/10 bg-white/5 text-[#C9C3B8] hover:bg-white/10"
                      }`}
                    >
                      {STATUS_LABELS[st].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="clay-glass-soft rounded-2xl px-3 py-2 text-xs"
                  >
                    <div className="flex justify-between font-semibold text-[#F4F1EA]">
                      <span>
                        {item.quantity}x {item.itemName}
                        {item.flavor ? ` (${item.flavor})` : ""}
                      </span>
                      <span className="text-[#E8A824]">
                        {formatEurDecimals(item.lineTotalEur)}
                      </span>
                    </div>
                    {item.selectedProteins && item.selectedProteins.length > 0 && (
                      <p className="mt-0.5 text-[11px] font-semibold text-[#F2B93B]">
                        {item.selectedProteins.length === 1 ? "Proteína" : "Proteínas"}:{" "}
                        {item.selectedProteins.join(", ")}
                      </p>
                    )}
                    {item.freeToppings?.length > 0 && (
                      <p className="mt-0.5 text-[11px] text-[#7AE5A6]">
                        Gratis: {item.freeToppings.join(", ")}
                      </p>
                    )}
                    {item.removedIngredients && item.removedIngredients.length > 0 && (
                      <p className="text-[11px] text-amber-300">
                        {item.removedIngredients.join(", ")}
                      </p>
                    )}
                    {item.withFries && (
                      <p className="text-[11px] text-[#F2B93B]">+ Papas fritas</p>
                    )}
                    {Array.isArray(item.extras) &&
                      item.extras.map((ex, i) => (
                        <p key={i} className="text-[11px] text-[#C9C3B8]">
                          + {ex.quantity}x {ex.name}
                        </p>
                      ))}
                    {item.note && (
                      <p className="mt-0.5 text-[11px] italic text-[#F4F1EA]/85">
                        Nota: {item.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
