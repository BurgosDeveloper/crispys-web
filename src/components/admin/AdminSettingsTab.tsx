import { useEffect, useState } from "react";
import { Check, Coins, KeyRound, Save, Store } from "lucide-react";
import type { StoreSettings } from "../../types";
import { formatBs, formatCop, toBs, toCop } from "../../utils/format";

export function AdminSettingsTab() {
  const [settings, setSettings] = useState<StoreSettings>({
    storeOpen: true,
    closedMessage: "",
    whatsappNumber: "584247233577",
    friesServicePrice: 2,
    announcementText: "",
    rateBsEur: 60,
    rateCopEur: 4500,
  });
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passMsg, setPassMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setSettings(d.settings);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg("");
    const res = await fetch("/api/admin/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPassMsg(data.error || "No pudimos cambiar tu clave.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setPassMsg("¡Clave cambiada con éxito!");
  };

  if (loading) {
    return (
      <div className="clay-glass-card h-64 rounded-3xl p-5">
        <div className="skeleton-shimmer h-full rounded-2xl" />
      </div>
    );
  }

  const safeBs = Number(settings.rateBsEur) || 0;
  const safeCop = Number(settings.rateCopEur) || 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form
        onSubmit={saveSettings}
        className="clay-glass-card space-y-4 rounded-3xl p-5 sm:p-6"
      >
        <div className="flex items-center gap-2">
          <Store className="h-5 w-5 text-[#E8A824]" />
          <h2 className="font-display text-xl font-bold text-[#F4F1EA]">
            Estado de tu tienda y tasas
          </h2>
        </div>

        {/* Interruptor grande abierto / cerrado */}
        <button
          type="button"
          onClick={() =>
            setSettings((s) => ({ ...s, storeOpen: !s.storeOpen }))
          }
          className={`flex w-full cursor-pointer items-center justify-between rounded-2xl p-4 text-left transition-all ${
            settings.storeOpen
              ? "border border-[#1E9B56]/45 bg-[#1E9B56]/20"
              : "border border-[#E8A824]/40 bg-[#E8A824]/15"
          }`}
        >
          <div>
            <p className="font-display text-base font-bold text-[#F4F1EA]">
              {settings.storeOpen
                ? "Tienda ABIERTA (recibiendo pedidos)"
                : "Tienda CERRADA (pedidos pausados)"}
            </p>
            <p className="text-xs text-[#C9C3B8]">
              Toca aquí para abrir o cerrar con un clic
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 font-display text-xs font-bold ${
              settings.storeOpen
                ? "bg-[#25AF63] text-[#111]"
                : "bg-[#E8A824] text-[#111]"
            }`}
          >
            {settings.storeOpen ? "ABIERTA" : "CERRADA"}
          </span>
        </button>

        {/* Tasas de cambio del día (Bs y COP por 1 €) */}
        <div className="clay-glass-soft space-y-3 rounded-2xl p-4">
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-[#E8A824]" />
            <p className="font-display text-sm font-bold text-[#F4F1EA]">
              Tasas de cambio del día (por cada 1 €)
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
                Bolívares por 1 €
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={settings.rateBsEur}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    rateBsEur: parseFloat(e.target.value || "0"),
                  })
                }
                className="clay-glass-card w-full rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#E8A824] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
                Pesos (COP) por 1 €
              </label>
              <input
                type="number"
                step="10"
                min="1"
                required
                value={settings.rateCopEur}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    rateCopEur: parseFloat(e.target.value || "0"),
                  })
                }
                className="clay-glass-card w-full rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#E8A824] focus:outline-none"
              />
            </div>
          </div>

          <p className="text-[11.5px] text-[#C9C3B8]">
            Ejemplo en vivo: una burger de <strong className="text-[#F4F1EA]">€ 7,00</strong>{" "}
            se muestra en{" "}
            <strong className="text-[#7AE5A6]">{formatBs(toBs(7, safeBs))}</strong> y{" "}
            <strong className="text-[#F2B93B]">{formatCop(toCop(7, safeCop))}</strong>.
          </p>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
            Mensaje cuando esté cerrada
          </label>
          <textarea
            rows={2}
            value={settings.closedMessage}
            onChange={(e) =>
              setSettings({ ...settings, closedMessage: e.target.value })
            }
            className="clay-glass-soft w-full rounded-2xl px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:outline-none"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
              WhatsApp de pedidos (sin +)
            </label>
            <input
              value={settings.whatsappNumber}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  whatsappNumber: e.target.value.replace(/\D/g, ""),
                })
              }
              className="clay-glass-soft w-full rounded-2xl px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
              Precio servicio de papas (€)
            </label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={settings.friesServicePrice}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  friesServicePrice: parseFloat(e.target.value || "0"),
                })
              }
              className="clay-glass-soft w-full rounded-2xl px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
            Aviso arriba del menú
          </label>
          <input
            value={settings.announcementText}
            onChange={(e) =>
              setSettings({ ...settings, announcementText: e.target.value })
            }
            className="clay-glass-soft w-full rounded-2xl px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="clay-btn-gold flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl py-3.5 font-display text-sm font-bold"
        >
          {saved ? (
            <>
              <Check className="h-4 w-4" />
              ¡Cambios guardados!
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Guardar ajustes de tienda
            </>
          )}
        </button>
      </form>

      {/* Cambiar clave */}
      <form
        onSubmit={changePassword}
        className="clay-glass-card space-y-4 self-start rounded-3xl p-5 sm:p-6"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[#E8A824]" />
          <h2 className="font-display text-xl font-bold text-[#F4F1EA]">
            Cambiar tu clave de acceso
          </h2>
        </div>
        <p className="text-xs text-[#C9C3B8]">
          Usa una clave personal de al menos 8 caracteres para mantener tu panel
          protegido.
        </p>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
            Clave actual
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="clay-glass-soft w-full rounded-2xl px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
            Clave nueva (mínimo 8 letras o números)
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="clay-glass-soft w-full rounded-2xl px-3.5 py-2.5 text-sm text-[#F4F1EA] focus:outline-none"
          />
        </div>

        {passMsg && (
          <p className="rounded-2xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-[#F2B93B]">
            {passMsg}
          </p>
        )}

        <button
          type="submit"
          className="clay-chip w-full cursor-pointer rounded-2xl py-3 font-display text-sm font-bold text-[#F4F1EA] hover:bg-white/12"
        >
          Actualizar clave
        </button>
      </form>
    </div>
  );
}
