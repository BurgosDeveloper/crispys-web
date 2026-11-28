import { useEffect, useState } from "react";
import {
  BarChart3,
  ExternalLink,
  LogOut,
  Settings,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { AdminLogin } from "../components/admin/AdminLogin";
import { AdminMenuTab } from "../components/admin/AdminMenuTab";
import { AdminMetricsTab } from "../components/admin/AdminMetricsTab";
import { AdminOrdersTab } from "../components/admin/AdminOrdersTab";
import { AdminSettingsTab } from "../components/admin/AdminSettingsTab";

type TabKey = "resumen" | "pedidos" | "menu" | "tienda";

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("resumen");

  useEffect(() => {
    fetch("/api/admin/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.authenticated) setUsername(d.username);
      })
      .finally(() => setChecking(false));
  }, []);

  const handleExit = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setUsername(null);
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121213] text-[#F4F1EA]">
        <div className="clay-glass-card rounded-3xl px-8 py-6 text-center">
          <img
            src="/images/brand/crispys-logo.png"
            alt="Crispys"
            className="mx-auto h-12 w-auto"
          />
          <p className="mt-3 text-sm text-[#C9C3B8]">Abriendo tu espacio...</p>
        </div>
      </div>
    );
  }

  if (!username) {
    return <AdminLogin onSuccess={(u) => setUsername(u)} />;
  }

  const tabs: Array<{ key: TabKey; label: string; icon: typeof BarChart3 }> = [
    { key: "resumen", label: "Resumen", icon: BarChart3 },
    { key: "pedidos", label: "Pedidos", icon: ShoppingBag },
    { key: "menu", label: "Menú y precios", icon: UtensilsCrossed },
    { key: "tienda", label: "Mi tienda", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#121213] px-4 py-5 text-[#F4F1EA] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Cabecera del dueño */}
        <header className="clay-glass-card flex flex-col justify-between gap-4 rounded-3xl p-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/brand/crispys-logo.png"
              alt="Crispys"
              className="h-10 w-auto"
            />
            <div>
              <h1 className="font-display text-lg font-bold text-[#F4F1EA]">
                Control de Crispys
              </h1>
              <p className="text-xs text-[#C9C3B8]">Hola, {username}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="clay-chip inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold text-[#F4F1EA]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#E8A824]" />
              Ver la web
            </a>
            <button
              type="button"
              onClick={handleExit}
              className="clay-chip inline-flex cursor-pointer items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </header>

        {/* Navegación por pestañas */}
        <nav className="clay-glass-soft no-scrollbar flex gap-2 overflow-x-auto rounded-2xl p-1.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-display text-sm font-semibold transition-all ${
                  active
                    ? "clay-chip-active"
                    : "text-[#C9C3B8] hover:text-[#F4F1EA]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </nav>

        {/* Contenido activo */}
        <main>
          {activeTab === "resumen" && <AdminMetricsTab />}
          {activeTab === "pedidos" && <AdminOrdersTab />}
          {activeTab === "menu" && <AdminMenuTab />}
          {activeTab === "tienda" && <AdminSettingsTab />}
        </main>
      </div>
    </div>
  );
}
