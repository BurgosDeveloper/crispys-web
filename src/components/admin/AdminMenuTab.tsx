import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type {
  FreeTopping,
  MenuItem,
  ProteinOption,
  SodaFlavor,
} from "../../types";
import { formatEurDecimals } from "../../utils/format";
import { CrispyImage } from "../CrispyImage";

type SubTabKey = "products" | "proteins" | "toppings" | "flavors";
type CategoryFilter = "all" | MenuItem["category"];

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
  "/images/menu/DSC_1035.jpg",
  "/images/menu/DSC_1040.jpg",
  "/images/menu/DSC_1068.jpg",
  "/images/menu/supersmash.jpg",
  "/images/menu/tasty.jpg",
  "/images/menu/queso.png",
  "/images/menu/tocineta.png",
  "/images/menu/refresco-350ml.png",
  "/images/menu/refresco-2lt.png",
  "/images/menu/agua.png",
  "/images/menu/lata.png",
  "item:burger-new",
  "item:extra-protein",
  "drink:nestea",
  "drink:beer",
  "drink:slush",
];

interface DraftItem {
  id?: number;
  name: string;
  category: MenuItem["category"];
  description: string;
  priceEur: string;
  imageUrl: string;
  badge: string;
  supportsToppings: boolean;
  supportsFries: boolean;
  requiresFlavor: boolean;
  defaultProteins: string[];
  available: boolean;
}

function createDraftForCategory(category: MenuItem["category"]): DraftItem {
  const isBurger = category === "burgers" || category === "specials";
  return {
    name: "",
    category,
    description: "",
    priceEur: category === "drinks" ? "1.5" : isBurger ? "7" : "2",
    imageUrl:
      category === "drinks"
        ? "/images/menu/refresco-350ml.png"
        : isBurger
          ? "item:burger-new"
          : "/images/menu/DSC_0994.jpg",
    badge: "",
    supportsToppings: isBurger,
    supportsFries: isBurger,
    requiresFlavor: category === "drinks",
    defaultProteins: [],
    available: true,
  };
}

function itemToDraft(item: MenuItem): DraftItem {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    description: item.description,
    priceEur: String(item.priceEur),
    imageUrl: item.imageUrl,
    badge: item.badge ?? "",
    supportsToppings: item.supportsToppings,
    supportsFries: item.supportsFries,
    requiresFlavor: Boolean(item.requiresFlavor),
    defaultProteins: [...(item.defaultProteins ?? [])],
    available: item.available,
  };
}

interface SimpleOptionListProps {
  title: string;
  subtitle: string;
  placeholder: string;
  rows: Array<{ id: string | number; name: string; available?: boolean }>;
  error: string;
  newValue: string;
  onChangeNewValue: (val: string) => void;
  onAdd: (e: React.FormEvent) => void;
  onToggle: (id: string | number, current: boolean) => void;
  onDelete: (id: string | number) => void;
}

function SimpleOptionList({
  title,
  subtitle,
  placeholder,
  rows,
  error,
  newValue,
  onChangeNewValue,
  onAdd,
  onToggle,
  onDelete,
}: SimpleOptionListProps) {
  return (
    <div className="clay-glass-card space-y-4 rounded-3xl p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-base font-bold text-[#F4F1EA]">
            {title}
          </h3>
          <p className="text-xs text-[#C9C3B8]">{subtitle}</p>
        </div>

        <form onSubmit={onAdd} className="flex items-center gap-2">
          <input
            type="text"
            maxLength={60}
            placeholder={placeholder}
            value={newValue}
            onChange={(e) => onChangeNewValue(e.target.value)}
            className="clay-glass-soft w-48 rounded-xl px-3 py-2 text-xs text-[#F4F1EA] placeholder-[#C9C3B8]/60 focus:outline-none sm:w-56"
          />
          <button
            type="submit"
            className="clay-btn-gold inline-flex cursor-pointer items-center gap-1 rounded-xl px-3.5 py-2 font-display text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" />
            Agregar
          </button>
        </form>
      </div>

      {error && <p className="text-xs font-semibold text-red-300">{error}</p>}

      {rows.length === 0 ? (
        <p className="text-xs text-[#C9C3B8]">Aún no hay opciones cargadas aquí.</p>
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => {
            const isAvailable = row.available !== false;
            return (
              <div
                key={row.id}
                className="clay-glass-soft flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5"
              >
                <span className="truncate text-xs font-bold text-[#F4F1EA]">
                  {row.name}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggle(row.id, isAvailable)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      isAvailable
                        ? "bg-[#1E9B56]/25 text-[#7AE5A6] hover:bg-[#1E9B56]/35"
                        : "bg-red-500/20 text-red-300 hover:bg-red-500/30"
                    }`}
                  >
                    {isAvailable ? "Disponible" : "Agotado · Oculto"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(row.id)}
                    aria-label={`Eliminar ${row.name}`}
                    className="cursor-pointer rounded-full p-1 text-[#C9C3B8] hover:bg-red-500/20 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AdminMenuTab() {
  const [subTab, setSubTab] = useState<SubTabKey>("products");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [proteins, setProteins] = useState<ProteinOption[]>([]);
  const [toppings, setToppings] = useState<FreeTopping[]>([]);
  const [flavors, setFlavors] = useState<SodaFlavor[]>([]);
  const [loading, setLoading] = useState(true);

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [draft, setDraft] = useState<DraftItem | null>(null);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftError, setDraftError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [proteinToAdd, setProteinToAdd] = useState("");

  const [newProtein, setNewProtein] = useState("");
  const [proteinError, setProteinError] = useState("");
  const [newTopping, setNewTopping] = useState("");
  const [toppingError, setToppingError] = useState("");
  const [newFlavor, setNewFlavor] = useState("");
  const [flavorError, setFlavorError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/menu").then((r) => (r.ok ? r.json() : { items: [] })),
      fetch("/api/admin/proteins").then((r) => (r.ok ? r.json() : { proteins: [] })),
      fetch("/api/admin/toppings").then((r) => (r.ok ? r.json() : { toppings: [] })),
      fetch("/api/admin/flavors").then((r) => (r.ok ? r.json() : { flavors: [] })),
    ])
      .then(([menuData, protData, topData, flavData]) => {
        setItems(menuData.items ?? []);
        setProteins(protData.proteins ?? []);
        setToppings(topData.toppings ?? []);
        setFlavors(flavData.flavors ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((it) => {
      if (categoryFilter !== "all" && it.category !== categoryFilter) return false;
      if (q && !it.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, categoryFilter, searchQuery]);

  const toggleItemAvailable = async (item: MenuItem) => {
    const next = !item.available;
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, available: next } : it))
    );
    await fetch(`/api/admin/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: next }),
    });
  };

  const openCreateModal = () => {
    const defaultCat: MenuItem["category"] =
      categoryFilter === "all" ? "burgers" : categoryFilter;
    setDraft(createDraftForCategory(defaultCat));
    setDraftError("");
    setConfirmDeleteId(null);
    setProteinToAdd(proteins[0]?.name ?? "");
  };

  const openEditModal = (item: MenuItem) => {
    setDraft(itemToDraft(item));
    setDraftError("");
    setConfirmDeleteId(null);
    setProteinToAdd(proteins[0]?.name ?? "");
  };

  const handleDraftCategoryChange = (nextCat: MenuItem["category"]) => {
    if (!draft) return;
    if (draft.id) {
      setDraft({ ...draft, category: nextCat });
      return;
    }
    const base = createDraftForCategory(nextCat);
    setDraft({
      ...base,
      name: draft.name,
      description: draft.description,
      badge: draft.badge,
    });
  };

  const addProteinSlot = () => {
    if (!draft || !proteinToAdd || draft.defaultProteins.length >= 3) return;
    setDraft({
      ...draft,
      defaultProteins: [...draft.defaultProteins, proteinToAdd],
    });
  };

  const removeProteinSlot = (slotIdx: number) => {
    if (!draft) return;
    setDraft({
      ...draft,
      defaultProteins: draft.defaultProteins.filter((_, idx) => idx !== slotIdx),
    });
  };

  const saveDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setDraftError("");
    const parsedPrice = Number(draft.priceEur);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0.5) {
      setDraftError("Escribe un precio válido (mínimo € 0,50).");
      return;
    }
    if (draft.name.trim().length < 2) {
      setDraftError("Escribe un nombre de al menos 2 letras.");
      return;
    }
    if (draft.description.trim().length < 3) {
      setDraftError("Agrega una descripción corta.");
      return;
    }

    setSavingDraft(true);
    try {
      const payload = {
        name: draft.name.trim(),
        category: draft.category,
        description: draft.description.trim(),
        priceEur: parsedPrice,
        imageUrl: draft.imageUrl,
        badge: draft.badge.trim() || null,
        supportsToppings: draft.supportsToppings,
        supportsFries: draft.supportsFries,
        requiresFlavor: draft.requiresFlavor,
        defaultProteins:
          draft.category === "burgers" || draft.category === "specials"
            ? draft.defaultProteins
            : [],
        available: draft.available,
      };

      const res = await fetch(
        draft.id ? `/api/admin/menu/${draft.id}` : "/api/admin/menu",
        {
          method: draft.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDraftError(data.error || "No pudimos guardar los cambios.");
        return;
      }

      if (draft.id) {
        setItems((prev) =>
          prev.map((it) => (it.id === draft.id ? data.item : it))
        );
      } else {
        setItems((prev) => [...prev, data.item]);
      }
      setDraft(null);
    } finally {
      setSavingDraft(false);
    }
  };

  const deleteDraftItem = async (itemId: number) => {
    const res = await fetch(`/api/admin/menu/${itemId}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((it) => it.id !== itemId));
      setDraft(null);
      setConfirmDeleteId(null);
    }
  };

  // Proteínas CRUD
  const addProtein = async (e: React.FormEvent) => {
    e.preventDefault();
    setProteinError("");
    const clean = newProtein.trim();
    if (clean.length < 2) return;
    const res = await fetch("/api/admin/proteins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: clean, available: true }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setProteinError(data.error || "No pudimos agregar esa proteína.");
      return;
    }
    setProteins((prev) => [...prev, data.protein]);
    setNewProtein("");
  };

  const toggleProtein = async (id: string | number, current: boolean) => {
    const next = !current;
    setProteins((prev) =>
      prev.map((p) => (p.id === id ? { ...p, available: next } : p))
    );
    await fetch(`/api/admin/proteins/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: next }),
    });
  };

  const removeProtein = async (id: string | number) => {
    setProteins((prev) => prev.filter((p) => p.id !== id));
    await fetch(`/api/admin/proteins/${id}`, { method: "DELETE" });
  };

  // Toppings gratis CRUD
  const addTopping = async (e: React.FormEvent) => {
    e.preventDefault();
    setToppingError("");
    const clean = newTopping.trim();
    if (clean.length < 2) return;
    const res = await fetch("/api/admin/toppings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: clean, available: true }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setToppingError(data.error || "No pudimos agregar ese ingrediente.");
      return;
    }
    setToppings((prev) => [...prev, data.topping]);
    setNewTopping("");
  };

  const toggleTopping = async (id: string | number, current: boolean) => {
    const next = !current;
    setToppings((prev) =>
      prev.map((t) => (t.id === id ? { ...t, available: next } : t))
    );
    await fetch(`/api/admin/toppings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: next }),
    });
  };

  const removeTopping = async (id: string | number) => {
    setToppings((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/admin/toppings/${id}`, { method: "DELETE" });
  };

  // Sabores de refresco CRUD
  const addFlavor = async (e: React.FormEvent) => {
    e.preventDefault();
    setFlavorError("");
    const clean = newFlavor.trim();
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
    setNewFlavor("");
  };

  const toggleFlavor = async (id: string | number, current: boolean) => {
    const next = !current;
    setFlavors((prev) =>
      prev.map((f) => (f.id === id ? { ...f, available: next } : f))
    );
    await fetch(`/api/admin/flavors/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: next }),
    });
  };

  const removeFlavor = async (id: string | number) => {
    setFlavors((prev) => prev.filter((f) => f.id !== id));
    await fetch(`/api/admin/flavors/${id}`, { method: "DELETE" });
  };

  const subTabs: Array<{ key: SubTabKey; label: string; count: number }> = [
    { key: "products", label: "Productos", count: items.length },
    { key: "proteins", label: "Proteínas", count: proteins.length },
    { key: "toppings", label: "Ingredientes gratis", count: toppings.length },
    { key: "flavors", label: "Sabores de refresco", count: flavors.length },
  ];

  const isBurgerDraft =
    draft?.category === "burgers" || draft?.category === "specials";

  return (
    <div className="space-y-5">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F4F1EA]">
            Menú y precios
          </h2>
          <p className="text-xs text-[#C9C3B8]">
            Lo que marques como agotado se oculta automáticamente para tus clientes
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="clay-btn-gold inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 font-display text-sm font-bold"
        >
          <Plus className="h-4 w-4" />
          Nuevo producto
        </button>
      </div>

      {/* Navegación rápida entre secciones del menú */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {subTabs.map((t) => {
          const active = subTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setSubTab(t.key)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition-all ${
                active
                  ? "clay-chip-active"
                  : "clay-chip text-[#C9C3B8] hover:text-[#F4F1EA]"
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  active ? "bg-black/15 text-[#141311]" : "bg-white/10 text-[#F4F1EA]"
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {subTab === "products" && (
        <div className="space-y-4">
          {/* Barra compacta de filtro y búsqueda */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  ["all", "Todos"],
                  ["burgers", "Clásicas"],
                  ["specials", "Especiales"],
                  ["nuggets", "Nuggets"],
                  ["extras", "Adicionales"],
                  ["drinks", "Bebidas"],
                ] as Array<[CategoryFilter, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategoryFilter(key)}
                  className={`shrink-0 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    categoryFilter === key
                      ? "bg-[#E8A824]/20 text-[#F2B93B] ring-1 ring-[#E8A824]/45"
                      : "clay-chip text-[#C9C3B8] hover:text-[#F4F1EA]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="clay-glass-soft flex items-center gap-2 rounded-xl px-3 py-2 sm:w-64">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#C9C3B8]" />
              <input
                type="text"
                placeholder="Buscar producto..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-[#F4F1EA] placeholder-[#C9C3B8]/60 focus:outline-none"
              />
            </div>
          </div>

          {loading ? (
            <div className="grid gap-3 md:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="clay-glass-card h-28 rounded-3xl p-4">
                  <div className="skeleton-shimmer h-full rounded-2xl" />
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="clay-glass-card rounded-3xl p-8 text-center text-xs text-[#C9C3B8]">
              No encontramos productos con ese filtro.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className={`clay-glass-card flex items-center gap-3.5 rounded-3xl p-3.5 transition-opacity ${
                    !item.available ? "opacity-75" : ""
                  }`}
                >
                  <CrispyImage
                    src={item.imageUrl}
                    alt={item.name}
                    width={160}
                    className="h-20 w-20 shrink-0 rounded-2xl border border-white/10"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#C9C3B8]">
                        {CATEGORY_LABELS[item.category]}
                      </span>
                      {item.badge && (
                        <span className="rounded-full bg-[#E8A824]/20 px-2 py-0.5 text-[10px] font-bold text-[#F2B93B]">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex items-baseline justify-between gap-2">
                      <h3 className="truncate font-display text-sm font-bold text-[#F4F1EA]">
                        {item.name}
                      </h3>
                      <span className="tabular-nums shrink-0 font-display text-sm font-extrabold text-[#E8A824]">
                        {formatEurDecimals(item.priceEur)}
                      </span>
                    </div>

                    {item.defaultProteins && item.defaultProteins.length > 0 && (
                      <p className="mt-0.5 truncate text-[11px] text-[#C9C3B8]">
                        {item.defaultProteins.join(" + ")}
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleItemAvailable(item)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          item.available
                            ? "bg-[#1E9B56]/25 text-[#7AE5A6] hover:bg-[#1E9B56]/35"
                            : "bg-red-500/20 text-red-300 hover:bg-red-500/30"
                        }`}
                      >
                        {item.available ? (
                          <>
                            <Eye className="h-3 w-3" />
                            Visible
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" />
                            Agotado · Oculto
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="clay-chip inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold text-[#F4F1EA] hover:bg-white/15"
                      >
                        <Pencil className="h-3 w-3 text-[#E8A824]" />
                        Editar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === "proteins" && (
        <SimpleOptionList
          title="Proteínas disponibles"
          subtitle="Las que marques como agotadas se ocultan al instante del selector de proteínas."
          placeholder="Nueva proteína (ej: Carne BBQ)"
          rows={proteins}
          error={proteinError}
          newValue={newProtein}
          onChangeNewValue={setNewProtein}
          onAdd={addProtein}
          onToggle={toggleProtein}
          onDelete={removeProtein}
        />
      )}

      {subTab === "toppings" && (
        <SimpleOptionList
          title="Ingredientes gratis (máximo 2 por burger)"
          subtitle="Pausa o agrega cualquier adicional sin costo. Lo agotado no sale a los clientes."
          placeholder="Nuevo ingrediente (ej: Cebolla crispy)"
          rows={toppings}
          error={toppingError}
          newValue={newTopping}
          onChangeNewValue={setNewTopping}
          onAdd={addTopping}
          onToggle={toggleTopping}
          onDelete={removeTopping}
        />
      )}

      {subTab === "flavors" && (
        <SimpleOptionList
          title="Sabores de refresco"
          subtitle="Activa o pausa cualquier sabor. Si uno está agotado, desaparece para el cliente."
          placeholder="Nuevo sabor (ej: Chinotto)"
          rows={flavors}
          error={flavorError}
          newValue={newFlavor}
          onChangeNewValue={setNewFlavor}
          onAdd={addFlavor}
          onToggle={toggleFlavor}
          onDelete={removeFlavor}
        />
      )}

      {/* Modal limpio de creación / edición de producto */}
      <AnimatePresence>
        {draft && (
          <motion.div
            key="admin-item-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDraft(null)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          >
            <motion.form
              key="admin-item-modal"
              onSubmit={saveDraft}
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="clay-glass-card flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#F4F1EA]">
                    {draft.id ? `Editar ${draft.name}` : "Agregar producto nuevo"}
                  </h3>
                  <p className="text-xs text-[#C9C3B8]">
                    Ajusta lo necesario y guarda al instante
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  aria-label="Cerrar"
                  className="clay-chip flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#F4F1EA]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {/* Categoría en pastillas */}
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-[#C9C3B8]">
                    Categoría
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      Object.entries(CATEGORY_LABELS) as Array<
                        [MenuItem["category"], string]
                      >
                    ).map(([catKey, catLabel]) => (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => handleDraftCategoryChange(catKey)}
                        className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                          draft.category === catKey
                            ? "clay-chip-active"
                            : "clay-chip text-[#C9C3B8] hover:text-[#F4F1EA]"
                        }`}
                      >
                        {catLabel}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Nombre + Precio + Etiqueta */}
                <div className="grid gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
                      Nombre
                    </label>
                    <input
                      required
                      maxLength={80}
                      placeholder="Ej: Crispy Bacon"
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      className="clay-glass-soft w-full rounded-xl px-3 py-2 text-sm font-semibold text-[#F4F1EA] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
                      Precio (€)
                    </label>
                    <input
                      required
                      type="number"
                      step="0.5"
                      min="0.5"
                      value={draft.priceEur}
                      onChange={(e) =>
                        setDraft({ ...draft, priceEur: e.target.value })
                      }
                      className="clay-glass-soft w-full rounded-xl px-3 py-2 text-sm font-bold text-[#E8A824] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
                      Etiqueta (opcional)
                    </label>
                    <input
                      maxLength={30}
                      placeholder="Ej: ¡NEW!"
                      value={draft.badge}
                      onChange={(e) => setDraft({ ...draft, badge: e.target.value })}
                      className="clay-glass-soft w-full rounded-xl px-3 py-2 text-xs text-[#F4F1EA] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Descripción corta */}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#C9C3B8]">
                    Ingredientes o descripción corta
                  </label>
                  <textarea
                    required
                    rows={2}
                    maxLength={300}
                    placeholder="Carne de novillo, queso, tocineta..."
                    value={draft.description}
                    onChange={(e) =>
                      setDraft({ ...draft, description: e.target.value })
                    }
                    className="clay-glass-soft w-full rounded-xl px-3 py-2 text-xs text-[#F4F1EA] focus:outline-none"
                  />
                </div>

                {/* Proteínas base (solo hamburguesas y especiales) */}
                {isBurgerDraft && (
                  <div className="clay-glass-soft space-y-2.5 rounded-2xl p-3.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-[#F4F1EA]">
                          Proteínas base incluidas (máx. 3)
                        </p>
                        <p className="text-[11px] text-[#C9C3B8]">
                          El cliente las verá y podrá cambiarlas por cualquier proteína disponible
                        </p>
                      </div>
                    </div>

                    {draft.defaultProteins.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {draft.defaultProteins.map((protName, idx) => (
                          <span
                            key={`${protName}-${idx}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E8A824]/20 px-2.5 py-1 text-xs font-bold text-[#F2B93B]"
                          >
                            #{idx + 1} {protName}
                            <button
                              type="button"
                              onClick={() => removeProteinSlot(idx)}
                              aria-label={`Quitar ${protName}`}
                              className="cursor-pointer rounded-full p-0.5 hover:bg-black/25"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {draft.defaultProteins.length < 3 && proteins.length > 0 && (
                      <div className="flex items-center gap-2">
                        <select
                          value={proteinToAdd}
                          onChange={(e) => setProteinToAdd(e.target.value)}
                          className="clay-glass-soft flex-1 rounded-xl bg-[#1c1c21] px-3 py-1.5 text-xs text-[#F4F1EA] focus:outline-none"
                        >
                          {proteins.map((p) => (
                            <option key={p.id} value={p.name}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={addProteinSlot}
                          className="clay-chip inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#F4F1EA] hover:bg-white/15"
                        >
                          <Plus className="h-3.5 w-3.5 text-[#E8A824]" />
                          Añadir proteína
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Selector visual rápido de foto */}
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-[#C9C3B8]">
                    Foto del producto
                  </p>
                  <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
                    {AVAILABLE_PHOTOS.map((photo) => {
                      const active = draft.imageUrl === photo;
                      return (
                        <button
                          key={photo}
                          type="button"
                          onClick={() => setDraft({ ...draft, imageUrl: photo })}
                          className={`relative aspect-square cursor-pointer overflow-hidden rounded-xl border transition-all ${
                            active
                              ? "border-[#E8A824] ring-2 ring-[#E8A824]"
                              : "border-white/10 opacity-75 hover:opacity-100"
                          }`}
                        >
                          <CrispyImage
                            src={photo}
                            alt="Opción de foto"
                            width={120}
                            className="h-full w-full"
                          />
                          {active && (
                            <span className="absolute right-1 bottom-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E8A824] text-[#171717]">
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Opciones contextuales rápidas */}
                {(isBurgerDraft || draft.category === "drinks") && (
                  <div className="flex flex-wrap gap-3 text-xs text-[#C9C3B8]">
                    {isBurgerDraft && (
                      <>
                        <label className="flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={draft.supportsToppings}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                supportsToppings: e.target.checked,
                              })
                            }
                          />
                          Permite 2 adicionales gratis
                        </label>
                        <label className="flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={draft.supportsFries}
                            onChange={(e) =>
                              setDraft({ ...draft, supportsFries: e.target.checked })
                            }
                          />
                          Ofrece servicio de papas (+2€)
                        </label>
                      </>
                    )}
                    {draft.category === "drinks" && (
                      <label className="flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={draft.requiresFlavor}
                          onChange={(e) =>
                            setDraft({ ...draft, requiresFlavor: e.target.checked })
                          }
                        />
                        El cliente elige sabor de refresco
                      </label>
                    )}
                  </div>
                )}

                {draftError && (
                  <p className="rounded-xl bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-300">
                    {draftError}
                  </p>
                )}
              </div>

              {/* Pie del modal con estado y acciones */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({ ...draft, available: !draft.available })
                    }
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold ${
                      draft.available
                        ? "bg-[#1E9B56]/25 text-[#7AE5A6]"
                        : "bg-red-500/20 text-red-300"
                    }`}
                  >
                    {draft.available ? "Visible para clientes" : "Agotado · Oculto"}
                  </button>

                  {draft.id &&
                    (confirmDeleteId === draft.id ? (
                      <button
                        type="button"
                        onClick={() => deleteDraftItem(draft.id!)}
                        className="cursor-pointer rounded-full bg-red-500/30 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-500/45"
                      >
                        Confirmar borrar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(draft.id!)}
                        className="cursor-pointer rounded-full p-1.5 text-[#C9C3B8] hover:bg-red-500/20 hover:text-red-300"
                        aria-label="Eliminar producto"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDraft(null)}
                    className="clay-chip cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-[#C9C3B8]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingDraft}
                    className="clay-btn-gold cursor-pointer rounded-xl px-5 py-2 font-display text-xs font-bold disabled:opacity-50"
                  >
                    {savingDraft ? "Guardando..." : "Guardar"}
                  </button>
                </div>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
