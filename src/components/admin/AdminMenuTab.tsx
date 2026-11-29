import { useEffect, useState } from "react";
import { Check, Plus, Save, Trash2 } from "lucide-react";
import type { MenuItem, SodaFlavor } from "../../types";
import { formatEurDecimals } from "../../utils/format";
import { CrispyImage } from "../CrispyImage";

const CATEGORY_LABELS: Record<MenuItem["category"], string> = {
  burgers: "Clásicas",
  specials: "Especiales",
  nuggets: "Nuggets",
  extras: "Adicionales",
  drinks: "Bebidas",
};

const AVAILABLE_PHOTOS = [
  "/images/menu/DSC_0956.jpg",
  "/images/menu/DSC_0969.jpg",
  "/images/menu/DSC_0982.jpg",
  "/images/menu/DSC_0987.jpg",
  "/images/menu/DSC_0989.jpg",
  "/images/menu/DSC_0994.jpg",
  "/images/menu/DSC_0998.jpg",
  "/images/menu/DSC_1013.jpg",
  "/images/menu/DSC_1035.jpg",
  "/images/menu/DSC_1040.jpg",
  "/images/menu/DSC_1068.jpg",
  "item:burger-new",
  "drink:bottle-350",
  "drink:can",
];

export function AdminMenuTab() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [flavors, setFlavors] = useState<SodaFlavor[]>([]);
  const [newFlavorName, setNewFlavorName] = useState("");
  const [flavorError, setFlavorError] = useState("");
  const [loading, setLoading] = useState(true);
  const [savedId, setSavedId] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);

  const [newItem, setNewItem] = useState({
    name: "",
    category: "burgers" as MenuItem["category"],
    description: "",
    priceEur: "7",
    imageUrl: AVAILABLE_PHOTOS[0],
    badge: "",
    supportsToppings: true,
    supportsFries: true,
    requiresFlavor: false,
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/menu").then((r) => (r.ok ? r.json() : { items: [] })),
      fetch("/api/admin/flavors").then((r) => (r.ok ? r.json() : { flavors: [] })),
    ])
      .then(([menuData, flavorData]) => {
        setItems(menuData.items ?? []);
        setFlavors(flavorData.flavors ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleFlavorAvailable = async (flavor: SodaFlavor) => {
    const next = !flavor.available;
    setFlavors((prev) =>
      prev.map((f) => (f.id === flavor.id ? { ...f, available: next } : f))
    );
    await fetch(`/api/admin/flavors/${flavor.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: next }),
    });
  };

  const addFlavor = async (e: React.FormEvent) => {
    e.preventDefault();
    setFlavorError("");
    const clean = newFlavorName.trim();
    if (clean.length < 2) return;
    const res = await fetch("/api/admin/flavors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: clean, available: true }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFlavorError(data.error || "No pudimos agregar ese sabor.");
      return;
    }
    setFlavors((prev) => [...prev, data.flavor]);
    setNewFlavorName("");
  };

  const removeFlavor = async (flavorId: number) => {
    setFlavors((prev) => prev.filter((f) => f.id !== flavorId));
    await fetch(`/api/admin/flavors/${flavorId}`, { method: "DELETE" });
  };

  const updateLocal = (id: number, patch: Partial<MenuItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const saveItem = async (item: MenuItem) => {
    const res = await fetch(`/api/admin/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: item.name,
        description: item.description,
        priceEur: Number(item.priceEur),
        badge: item.badge || null,
        available: item.available,
      }),
    });
    if (res.ok) {
      setSavedId(item.id);
      setTimeout(() => setSavedId((cur) => (cur === item.id ? null : cur)), 1800);
    }
  };

  const toggleAvailable = async (item: MenuItem) => {
    const next = !item.available;
    updateLocal(item.id, { available: next });
    await fetch(`/api/admin/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: next }),
    });
  };

  const createItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newItem,
        priceEur: Number(newItem.priceEur),
        badge: newItem.badge.trim() || null,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) => [...prev, data.item]);
      setShowNew(false);
      setNewItem({
        name: "",
        category: "burgers",
        description: "",
        priceEur: "7",
        imageUrl: AVAILABLE_PHOTOS[0],
        badge: "",
        supportsToppings: true,
        supportsFries: true,
        requiresFlavor: false,
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F4F1EA]">
            Menú y precios
          </h2>
          <p className="text-xs text-[#C9C3B8]">
            Cambia precios, textos o pausa cualquier producto al instante
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNew((s) => !s)}
          className="clay-btn-gold inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 font-display text-sm font-bold"
        >
          <Plus className="h-4 w-4" />
          Agregar producto nuevo
        </button>
      </div>

      {showNew && (
        <form
          onSubmit={createItem}
          className="clay-glass-card space-y-4 rounded-3xl p-5"
        >
          <h3 className="font-display text-base font-bold text-[#E8A824]">
            Nuevo plato en el menú
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              placeholder="Nombre (ej: Crispy Bacon)"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              className="clay-glass-soft rounded-xl px-3 py-2.5 text-sm text-[#F4F1EA] focus:outline-none"
            />
            <select
              value={newItem.category}
              onChange={(e) =>
                setNewItem({
                  ...newItem,
                  category: e.target.value as MenuItem["category"],
                })
              }
              className="clay-glass-soft rounded-xl bg-[#1c1c21] px-3 py-2.5 text-sm text-[#F4F1EA] focus:outline-none"
            >
              {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
            <input
              required
              type="number"
              step="0.5"
              min="0.5"
              placeholder="Precio en €"
              value={newItem.priceEur}
              onChange={(e) => setNewItem({ ...newItem, priceEur: e.target.value })}
              className="clay-glass-soft rounded-xl px-3 py-2.5 text-sm text-[#F4F1EA] focus:outline-none"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Ingredientes o descripción corta..."
            value={newItem.description}
            onChange={(e) =>
              setNewItem({ ...newItem, description: e.target.value })
            }
            className="clay-glass-soft w-full rounded-xl px-3 py-2.5 text-sm text-[#F4F1EA] focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#C9C3B8]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newItem.supportsToppings}
                onChange={(e) =>
                  setNewItem({ ...newItem, supportsToppings: e.target.checked })
                }
              />
              Permite toppings gratis
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newItem.supportsFries}
                onChange={(e) =>
                  setNewItem({ ...newItem, supportsFries: e.target.checked })
                }
              />
              Ofrece servicio de papas (+2€)
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newItem.requiresFlavor}
                onChange={(e) =>
                  setNewItem({ ...newItem, requiresFlavor: e.target.checked })
                }
              />
              El cliente elige sabor de refresco
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNew(false)}
              className="clay-chip cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-[#C9C3B8]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="clay-btn-gold cursor-pointer rounded-xl px-5 py-2 font-display text-xs font-bold"
            >
              Guardar producto
            </button>
          </div>
        </form>
      )}

      {/* Control de sabores de refrescos */}
      <div className="clay-glass-card space-y-3 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#F4F1EA]">
              Sabores de refresco
            </h3>
            <p className="text-xs text-[#C9C3B8]">
              Toca cualquier sabor para activarlo o pausarlo al instante si se agotó
            </p>
          </div>
          <form onSubmit={addFlavor} className="flex items-center gap-2">
            <input
              type="text"
              maxLength={60}
              placeholder="Nuevo sabor (ej: Chinotto)"
              value={newFlavorName}
              onChange={(e) => setNewFlavorName(e.target.value)}
              className="clay-glass-soft rounded-xl px-3 py-2 text-xs text-[#F4F1EA] placeholder-[#C9C3B8]/60 focus:outline-none"
            />
            <button
              type="submit"
              className="clay-btn-gold inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-2 font-display text-xs font-bold"
            >
              <Plus className="h-3.5 w-3.5" />
              Agregar
            </button>
          </form>
        </div>

        {flavorError && (
          <p className="text-xs font-semibold text-red-300">{flavorError}</p>
        )}

        <div className="flex flex-wrap gap-2">
          {flavors.map((fl) => (
            <div
              key={fl.id}
              className="clay-glass-soft flex items-center gap-2 rounded-2xl px-3 py-2"
            >
              <span className="text-xs font-bold text-[#F4F1EA]">{fl.name}</span>
              <button
                type="button"
                onClick={() => toggleFlavorAvailable(fl)}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  fl.available
                    ? "bg-[#1E9B56]/25 text-[#7AE5A6]"
                    : "bg-red-500/20 text-red-300"
                }`}
              >
                {fl.available ? "Disponible" : "Agotado"}
              </button>
              <button
                type="button"
                onClick={() => removeFlavor(fl.id)}
                aria-label={`Quitar sabor ${fl.name}`}
                className="cursor-pointer rounded-full p-1 text-[#C9C3B8] hover:bg-red-500/20 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="clay-glass-card h-36 rounded-3xl p-4">
              <div className="skeleton-shimmer h-full rounded-2xl" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="clay-glass-card rounded-3xl p-4">
              <div className="flex gap-3">
                <CrispyImage
                  src={item.imageUrl}
                  alt={item.name}
                  width={180}
                  className="h-20 w-20 shrink-0 rounded-2xl"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="clay-chip rounded-full px-2.5 py-0.5 text-[11px] text-[#C9C3B8]">
                      {CATEGORY_LABELS[item.category]}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleAvailable(item)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                        item.available
                          ? "bg-[#1E9B56]/25 text-[#7AE5A6]"
                          : "bg-red-500/20 text-red-300"
                      }`}
                    >
                      {item.available ? "Disponible" : "Agotado"}
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <input
                      value={item.name}
                      onChange={(e) => updateLocal(item.id, { name: e.target.value })}
                      className="clay-glass-soft w-full rounded-xl px-2.5 py-1.5 font-display text-sm font-bold text-[#F4F1EA] focus:outline-none"
                    />
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      value={item.priceEur}
                      onChange={(e) =>
                        updateLocal(item.id, {
                          priceEur: parseFloat(e.target.value || "0"),
                        })
                      }
                      aria-label={`Precio de ${item.name}`}
                      className="clay-glass-soft w-24 rounded-xl px-2.5 py-1.5 text-right font-display text-sm font-bold text-[#E8A824] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <textarea
                rows={2}
                value={item.description}
                onChange={(e) =>
                  updateLocal(item.id, { description: e.target.value })
                }
                className="clay-glass-soft mt-3 w-full rounded-xl px-3 py-2 text-xs text-[#C9C3B8] focus:outline-none"
              />

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-[#C9C3B8]">
                  Precio actual: {formatEurDecimals(item.priceEur)}
                </span>
                <button
                  type="button"
                  onClick={() => saveItem(item)}
                  className="clay-btn-gold inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-1.5 font-display text-xs font-bold"
                >
                  {savedId === item.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      ¡Guardado!
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      Guardar cambios
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
