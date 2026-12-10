import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  Euro,
  Eye,
  Flame,
  ShoppingBag,
  Smartphone,
  TrendingUp,
} from "lucide-react";
import { formatEurDecimals } from "../../utils/format";

interface MetricsData {
  range: string;
  kpis: {
    ventasEstimadasEur: number;
    pedidosTotales: number;
    pedidosCompletados: number;
    pedidosCancelados: number;
    ticketPromedioEur: number;
    visitasUnicas: number;
    tasaConversionPct: number;
    productoEstrella: string;
    porcentajeConPapas: number;
  };
  ventasPorDia: Array<{ fecha: string; ventas: number; pedidos: number }>;
  pedidosPorHora: Array<{ hora: string; pedidos: number }>;
  entregaDistribucion: Array<{ tipo: string; cantidad: number; ventas: number }>;
  topProductos: Array<{ nombre: string; unidades: number; ingresos: number }>;
  embudo: Array<{ paso: string; cantidad: number }>;
  masVistos: Array<{ nombre: string; vistas: number }>;
  dispositivos: Array<{ dispositivo: string; cantidad: number }>;
  toppingsFavoritos: Array<{ nombre: string; veces: number }>;
  metodosPago?: Array<{ metodo: string; cantidad: number; ventas: number }>;
}

const RANGES = [
  { key: "today", label: "Hoy" },
  { key: "7d", label: "Últimos 7 días" },
  { key: "30d", label: "Últimos 30 días" },
  { key: "all", label: "Todo el historial" },
];

const PIE_COLORS = ["#E8A824", "#1E9B56", "#6FB7D6"];

export function AdminMetricsTab() {
  const [range, setRange] = useState("7d");
  const [data, setData] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/metrics?range=${encodeURIComponent(range)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [range]);

  return (
    <div className="space-y-6">
      {/* Selector de fechas */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F4F1EA]">
            Cómo va tu negocio
          </h2>
          <p className="text-xs text-[#C9C3B8]">
            Números reales calculados con cada visita y pedido de la web
          </p>
        </div>

        <div className="clay-glass-soft flex flex-wrap gap-1.5 rounded-2xl p-1.5">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRange(r.key)}
              className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                range === r.key
                  ? "clay-chip-active"
                  : "text-[#C9C3B8] hover:text-[#F4F1EA]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading || !data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="clay-glass-card h-28 rounded-3xl p-4">
              <div className="skeleton-shimmer h-full rounded-2xl" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* 6 Tarjetas KPI principales */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                label: "Ventas estimadas",
                value: formatEurDecimals(data.kpis.ventasEstimadasEur),
                sub: `${data.kpis.pedidosCompletados} entregados`,
                icon: Euro,
              },
              {
                label: "Pedidos enviados a WhatsApp",
                value: String(data.kpis.pedidosTotales),
                sub: `${data.kpis.pedidosCancelados} cancelados`,
                icon: ShoppingBag,
              },
              {
                label: "Promedio por pedido",
                value: formatEurDecimals(data.kpis.ticketPromedioEur),
                sub: `${data.kpis.porcentajeConPapas}% sumó papas fritas`,
                icon: TrendingUp,
              },
              {
                label: "Visitas al menú",
                value: String(data.kpis.visitasUnicas),
                sub: "Personas distintas que entraron",
                icon: Eye,
              },
              {
                label: "Clientes que piden",
                value: `${data.kpis.tasaConversionPct}%`,
                sub: "De cada 100 visitas que envían pedido",
                icon: Flame,
              },
              {
                label: "Favorita del menú",
                value: data.kpis.productoEstrella,
                sub: "Lo más pedido en este período",
                icon: Award,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="clay-glass-card rounded-3xl p-5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-[#C9C3B8]">
                      {card.label}
                    </span>
                    <span className="clay-chip flex h-8 w-8 items-center justify-center rounded-xl text-[#E8A824]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-2 truncate font-display text-2xl font-bold text-[#F4F1EA]">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-[#C9C3B8]/85">{card.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Gráficas principales */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Ventas por día */}
            <div className="clay-glass-card rounded-3xl p-5 lg:col-span-8">
              <h3 className="font-display text-base font-bold text-[#F4F1EA]">
                Ventas por día (€)
              </h3>
              <p className="mb-4 text-xs text-[#C9C3B8]">
                Total estimado de pedidos recibidos cada día
              </p>
              {data.ventasPorDia.length === 0 ? (
                <p className="py-16 text-center text-sm text-[#C9C3B8]">
                  Aún no hay pedidos en este período.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.ventasPorDia}>
                      <defs>
                        <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#E8A824" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="#E8A824" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="fecha" stroke="#9C978E" fontSize={12} />
                      <YAxis stroke="#9C978E" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1a1a1f",
                          border: "1px solid rgba(255,255,255,0.12)",
                          borderRadius: "14px",
                          color: "#F4F1EA",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="ventas"
                        name="Ventas (€)"
                        stroke="#E8A824"
                        strokeWidth={2.5}
                        fill="url(#goldArea)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Delivery vs Retiro */}
            <div className="clay-glass-card rounded-3xl p-5 lg:col-span-4">
              <h3 className="font-display text-base font-bold text-[#F4F1EA]">
                Tipo de servicio
              </h3>
              <p className="mb-4 text-xs text-[#C9C3B8]">
                Delivery, Pickup o para comer en el local
              </p>
              {data.entregaDistribucion.length === 0 ? (
                <p className="py-16 text-center text-sm text-[#C9C3B8]">
                  Sin pedidos todavía.
                </p>
              ) : (
                <>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.entregaDistribucion}
                          dataKey="cantidad"
                          nameKey="tipo"
                          innerRadius={45}
                          outerRadius={74}
                          paddingAngle={4}
                        >
                          {data.entregaDistribucion.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#1a1a1f",
                            border: "1px solid rgba(255,255,255,0.12)",
                            borderRadius: "14px",
                            color: "#F4F1EA",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {data.entregaDistribucion.map((row, idx) => (
                      <div
                        key={row.tipo}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="flex items-center gap-2 text-[#F4F1EA]">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor: PIE_COLORS[idx % PIE_COLORS.length],
                            }}
                          />
                          {row.tipo}
                        </span>
                        <span className="font-semibold text-[#C9C3B8]">
                          {row.cantidad} ({formatEurDecimals(row.ventas)})
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Productos más pedidos y horas pico */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="clay-glass-card rounded-3xl p-5">
              <h3 className="font-display text-base font-bold text-[#F4F1EA]">
                Platos más pedidos
              </h3>
              <p className="mb-4 text-xs text-[#C9C3B8]">
                Unidades pedidas por cada opción del menú
              </p>
              {data.topProductos.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#C9C3B8]">
                  Aún sin pedidos.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.topProductos} layout="vertical">
                      <XAxis type="number" stroke="#9C978E" fontSize={12} />
                      <YAxis
                        type="category"
                        dataKey="nombre"
                        width={110}
                        stroke="#F4F1EA"
                        fontSize={11}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1a1a1f",
                          border: "1px solid rgba(255,255,255,0.12)",
                          borderRadius: "14px",
                          color: "#F4F1EA",
                        }}
                      />
                      <Bar
                        dataKey="unidades"
                        name="Unidades"
                        fill="#E8A824"
                        radius={[0, 8, 8, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="clay-glass-card rounded-3xl p-5">
              <h3 className="font-display text-base font-bold text-[#F4F1EA]">
                Horarios con más movimiento
              </h3>
              <p className="mb-4 text-xs text-[#C9C3B8]">
                A qué hora llegan más pedidos
              </p>
              {data.pedidosPorHora.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#C9C3B8]">
                  Aún sin datos por hora.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.pedidosPorHora}>
                      <XAxis dataKey="hora" stroke="#9C978E" fontSize={11} />
                      <YAxis stroke="#9C978E" fontSize={12} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1a1a1f",
                          border: "1px solid rgba(255,255,255,0.12)",
                          borderRadius: "14px",
                          color: "#F4F1EA",
                        }}
                      />
                      <Bar
                        dataKey="pedidos"
                        name="Pedidos"
                        fill="#1E9B56"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Fila inferior: Camino del cliente, Toppings favoritos, Más mirados y Dispositivos */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            <div className="clay-glass-card rounded-3xl p-5">
              <h3 className="font-display text-sm font-bold text-[#F4F1EA]">
                Camino del cliente
              </h3>
              <div className="mt-4 space-y-3">
                {data.embudo.map((step) => {
                  const max = Math.max(1, data.embudo[0]?.cantidad ?? 1);
                  const pct = Math.min(100, Math.round((step.cantidad / max) * 100));
                  return (
                    <div key={step.paso}>
                      <div className="flex justify-between text-xs">
                        <span className="text-[#C9C3B8]">{step.paso}</span>
                        <span className="font-bold text-[#F4F1EA]">
                          {step.cantidad}
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#E8A824]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="clay-glass-card rounded-3xl p-5">
              <h3 className="font-display text-sm font-bold text-[#F4F1EA]">
                Toppings gratis favoritos
              </h3>
              {data.toppingsFavoritos.length === 0 ? (
                <p className="mt-6 text-xs text-[#C9C3B8]">Sin datos todavía.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {data.toppingsFavoritos.map((t) => (
                    <li
                      key={t.nombre}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-[#C9C3B8]">{t.nombre}</span>
                      <span className="clay-chip rounded-full px-2.5 py-0.5 font-semibold text-[#E8A824]">
                        {t.veces}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="clay-glass-card rounded-3xl p-5">
              <h3 className="font-display text-sm font-bold text-[#F4F1EA]">
                Platos más mirados
              </h3>
              {data.masVistos.length === 0 ? (
                <p className="mt-6 text-xs text-[#C9C3B8]">Sin datos todavía.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {data.masVistos.map((m) => (
                    <li
                      key={m.nombre}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="truncate pr-2 text-[#C9C3B8]">{m.nombre}</span>
                      <span className="clay-chip rounded-full px-2.5 py-0.5 font-semibold text-[#F4F1EA]">
                        {m.vistas}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="clay-glass-card rounded-3xl p-5">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-[#E8A824]" />
                <h3 className="font-display text-sm font-bold text-[#F4F1EA]">
                  Desde dónde entran
                </h3>
              </div>
              {data.dispositivos.length === 0 ? (
                <p className="mt-6 text-xs text-[#C9C3B8]">Sin visitas todavía.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {data.dispositivos.map((d) => (
                    <li
                      key={d.dispositivo}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-[#C9C3B8]">{d.dispositivo}</span>
                      <span className="clay-chip rounded-full px-2.5 py-0.5 font-semibold text-[#7AE5A6]">
                        {d.cantidad}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Métodos de pago más usados */}
          <div className="clay-glass-card rounded-3xl p-5">
            <h3 className="font-display text-sm font-bold text-[#F4F1EA]">
              Métodos de pago elegidos
            </h3>
            <p className="mb-3 text-xs text-[#C9C3B8]">
              Cómo prefieren pagar tus clientes al enviar el pedido
            </p>
            {!data.metodosPago || data.metodosPago.length === 0 ? (
              <p className="text-xs text-[#C9C3B8]">Aún no hay pedidos en este período.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {data.metodosPago.map((mp) => (
                  <div
                    key={mp.metodo}
                    className="clay-glass-soft rounded-2xl p-3"
                  >
                    <p className="text-xs font-semibold text-[#C9C3B8]">{mp.metodo}</p>
                    <p className="mt-1 font-display text-xl font-bold text-[#E8A824]">
                      {mp.cantidad}
                    </p>
                    <p className="text-[11px] text-[#7AE5A6]">
                      {formatEurDecimals(mp.ventas)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
