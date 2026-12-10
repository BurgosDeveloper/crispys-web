import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import type {
  CartItem,
  CategoryKey,
  FreeTopping,
  MenuItem,
  ProteinOption,
  SodaFlavor,
  StoreSettings,
} from "../types";
import { getCartTotals, mergeCartItems } from "../utils/format";
import { trackEvent } from "../utils/tracking";
import { CategoryTabs } from "../components/CategoryTabs";
import { CheckoutDrawer } from "../components/CheckoutDrawer";
import { FloatingWhatsAppBar } from "../components/FloatingWhatsAppBar";
import { HeroShowcase } from "../components/HeroShowcase";
import { MenuCard } from "../components/MenuCard";
import { ProductModal } from "../components/ProductModal";

const SECTION_META: Record<
  Exclude<CategoryKey, "all">,
  { title: string; subtitle: string }
> = {
  burgers: {
    title: "Hamburguesas Clásicas",
    subtitle: "Elige hasta 2 adicionales gratis y personaliza los ingredientes a tu gusto.",
  },
  specials: {
    title: "Especiales de la Casa",
    subtitle: "Combinaciones dobles y triples con todo el sabor Crispys.",
  },
  nuggets: {
    title: "Nuggets con Papas",
    subtitle: "6 nuggets de pollo dorados acompañados de papas crujientes.",
  },
  extras: {
    title: "Adicionales",
    subtitle: "Suma extras o una ración adicional de papas.",
  },
  drinks: {
    title: "Bebidas Frías",
    subtitle: "Refrescos, Nestea, cerveza, agua y granizados para acompañar.",
  },
};

const SECTION_ORDER: Array<Exclude<CategoryKey, "all">> = [
  "burgers",
  "specials",
  "nuggets",
  "extras",
  "drinks",
];

const MENU_CACHE_KEY = "crispys_menu_v1";

function readCachedMenu(): {
  items?: MenuItem[];
  freeToppings?: FreeTopping[];
  proteins?: ProteinOption[];
  sodaFlavors?: SodaFlavor[];
  settings?: StoreSettings;
} | null {
  try {
    const raw = sessionStorage.getItem(MENU_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function HomePage() {
  const initialCache = useMemo(() => readCachedMenu(), []);
  const [items, setItems] = useState<MenuItem[]>(initialCache?.items ?? []);
  const [freeToppings, setFreeToppings] = useState<FreeTopping[]>(
    initialCache?.freeToppings ?? []
  );
  const [proteins, setProteins] = useState<ProteinOption[]>(
    initialCache?.proteins ?? []
  );
  const [sodaFlavors, setSodaFlavors] = useState<SodaFlavor[]>(
    initialCache?.sodaFlavors ?? []
  );
  const [settings, setSettings] = useState<StoreSettings>(
    initialCache?.settings ?? {
      storeOpen: true,
      closedMessage: "",
      whatsappNumber: "584247233577",
      friesServicePrice: 2,
      announcementText: "2 adicionales gratis en todas tus hamburguesas",
      rateBsEur: 60,
      rateCopEur: 4500,
    }
  );
  const [loading, setLoading] = useState(!initialCache?.items?.length);
  const [loadError, setLoadError] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("all");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    trackEvent("page_view");
    fetch("/api/menu")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setItems(data.items ?? []);
        setFreeToppings(data.freeToppings ?? []);
        setProteins(data.proteins ?? []);
        setSodaFlavors(data.sodaFlavors ?? []);
        if (data.settings) setSettings(data.settings);
        try {
          sessionStorage.setItem(MENU_CACHE_KEY, JSON.stringify(data));
        } catch {
          // ignorar cuota
        }
      })
      .catch(() => {
        if (!initialCache?.items?.length) {
          setLoadError("No pudimos mostrar el menú ahora. Recarga la página.");
        }
      })
      .finally(() => setLoading(false));
  }, [initialCache]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? "" : cur));
    }, 2200);
  }, []);

  const extrasCatalog = useMemo(
    () => items.filter((i) => i.category === "extras" && i.available),
    [items]
  );

  const drinksCatalog = useMemo(
    () => items.filter((i) => i.category === "drinks" && i.available),
    [items]
  );

  const qtyByMenuId = useMemo(() => {
    const map: Record<number, number> = {};
    for (const c of cart) {
      map[c.menuItemId] = (map[c.menuItemId] ?? 0) + c.quantity;
    }
    return map;
  }, [cart]);

  const { count, totalEur } = useMemo(() => getCartTotals(cart), [cart]);

  const handleOpenProduct = useCallback((item: MenuItem) => {
    trackEvent("item_view", item.slug);
    setSelectedItem(item);
  }, []);

  const handleAddItems = useCallback(
    (newItems: CartItem[]) => {
      for (const it of newItems) {
        trackEvent("add_to_cart", it.slug);
      }
      setCart((prev) => mergeCartItems(prev, newItems));
      const totalAdded = newItems.reduce((acc, it) => acc + it.quantity, 0);
      const mainName = newItems[0]?.name ?? "Producto";
      const hasMultipleTypes = newItems.some(
        (it) => it.menuItemId !== newItems[0]?.menuItemId
      );
      if (hasMultipleTypes) {
        showToast(`Agregado: ${totalAdded} productos al pedido`);
      } else if (totalAdded > 1) {
        showToast(`Agregado: ${totalAdded}x ${mainName}`);
      } else {
        showToast(`Agregado: ${mainName}`);
      }
    },
    [showToast]
  );

  const handleQuickAdd = useCallback(
    (item: MenuItem) => {
      if (!item.available || !settings.storeOpen) return;
      if (item.requiresFlavor) {
        setCheckoutOpen(false);
        setSelectedItem(item);
        return;
      }
      trackEvent("add_to_cart", item.slug);
      setCart((prev) => {
        const existing = prev.find(
          (c) =>
            c.menuItemId === item.id &&
            c.freeToppings.length === 0 &&
            c.removedIngredients.length === 0 &&
            (c.selectedProteins?.length ?? 0) === 0 &&
            !c.note &&
            !c.flavor &&
            !c.withFries &&
            c.extras.length === 0
        );
        if (existing) {
          return prev.map((c) =>
            c.uid === existing.uid ? { ...c, quantity: c.quantity + 1 } : c
          );
        }
        return [
          ...prev,
          {
            uid: `${item.id}-${Date.now()}`,
            menuItemId: item.id,
            slug: item.slug,
            name: item.name,
            category: item.category,
            imageUrl: item.imageUrl,
            unitPriceEur: item.priceEur,
            quantity: 1,
            freeToppings: [],
            removedIngredients: [],
            selectedProteins: [],
            note: "",
            flavor: "",
            withFries: false,
            friesPriceEur: 0,
            extras: [],
          },
        ];
      });
      showToast(`+1 ${item.name}`);
    },
    [settings.storeOpen, showToast]
  );

  const handleQuickDecrement = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) =>
          c.menuItemId === item.id &&
          c.freeToppings.length === 0 &&
          c.removedIngredients.length === 0 &&
          (c.selectedProteins?.length ?? 0) === 0 &&
          !c.note &&
          !c.flavor &&
          !c.withFries &&
          c.extras.length === 0
      );
      if (idx === -1) return prev;
      const target = prev[idx];
      if (target.quantity <= 1) {
        return prev.filter((_, i) => i !== idx);
      }
      return prev.map((c, i) =>
        i === idx ? { ...c, quantity: c.quantity - 1 } : c
      );
    });
  }, []);

  const handleUpdateQty = (uid: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.uid === uid ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemoveItem = (uid: string) => {
    setCart((prev) => prev.filter((c) => c.uid !== uid));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleOpenCart = () => {
    trackEvent("open_cart");
    setCheckoutOpen(true);
  };

  const handleBottomWhatsAppClick = () => {
    if (cart.length === 0) {
      menuRef.current?.scrollIntoView({ behavior: "smooth" });
      showToast("Elige tus productos arriba primero");
      return;
    }
    handleOpenCart();
  };

  const visibleSections =
    activeCategory === "all" ? SECTION_ORDER : [activeCategory];

  return (
    <div className="min-h-screen bg-[#F7F7F8] pb-28 text-[#1F1F1F]">
      <HeroShowcase
        settings={settings}
        freeToppings={freeToppings}
        cartCount={count}
        onOpenCart={handleOpenCart}
      />

      <div ref={menuRef}>
        <CategoryTabs active={activeCategory} onChange={setActiveCategory} />
      </div>

      {/* Notificación sobria al agregar */}
      {toastMsg && (
        <div className="fixed top-20 right-4 z-40 rounded-[4px] border border-[#1E9B56] bg-[#157740] px-4 py-2 text-xs font-semibold text-white shadow-lg sm:right-6">
          {toastMsg}
        </div>
      )}

      <main className="mx-auto mt-7 max-w-[1200px] px-4 sm:px-6">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="store-card flex h-[170px] overflow-hidden"
              >
                <div className="w-[140px] bg-[#EFEFF2]" />
                <div className="flex-1 space-y-3 p-4">
                  <div className="h-4 w-2/3 rounded-[3px] bg-[#EFEFF2]" />
                  <div className="h-3 w-full rounded-[3px] bg-[#F4F4F6]" />
                  <div className="h-3 w-4/5 rounded-[3px] bg-[#F4F4F6]" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="store-card p-8 text-center">
            <p className="text-base font-bold text-[#1F1F1F]">{loadError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="store-btn-dark mt-4 cursor-pointer px-5 py-2.5 text-sm font-bold"
            >
              Intentar de nuevo
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {visibleSections.map((secKey) => {
              const secItems = items.filter((i) => i.category === secKey && i.available);
              if (secItems.length === 0) return null;
              const meta = SECTION_META[secKey];
              return (
                <section key={secKey} className="menu-section-opt">
                  <div className="mb-4">
                    <h2 className="text-xl font-extrabold tracking-tight text-[#222222] sm:text-2xl">
                      {meta.title}
                    </h2>
                    <p className="mt-0.5 text-[13.5px] text-[#6B6B6B]">
                      {meta.subtitle}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
                    {secItems.map((item) => (
                      <MenuCard
                        key={item.id}
                        item={item}
                        qtyInCart={qtyByMenuId[item.id] ?? 0}
                        storeOpen={settings.storeOpen}
                        onSelect={handleOpenProduct}
                        onQuickAdd={handleQuickAdd}
                        onQuickDecrement={handleQuickDecrement}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer limpio estilo Rollo */}
      <footer className="mt-16 border-t border-[#E3E3E6] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#6B6B6B] sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 items-center justify-center rounded-[5px] bg-[#171717] px-2">
              <img
                src="/images/brand/crispys-logo.png"
                alt="Crispys"
                className="h-5 w-auto object-contain"
              />
            </div>
            <span className="font-bold text-[#1F1F1F]">CRISPYS BURGER</span>
            <span>· Precios en €</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Pedidos directos por WhatsApp</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Volver arriba"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#D4D4D8] bg-white text-[#303030] hover:border-[#171717]"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>

      <FloatingWhatsAppBar
        count={count}
        totalEur={totalEur}
        storeOpen={settings.storeOpen}
        onClick={handleBottomWhatsAppClick}
      />

      <ProductModal
        item={selectedItem}
        extrasCatalog={extrasCatalog}
        drinksCatalog={drinksCatalog}
        freeToppings={freeToppings}
        proteins={proteins}
        sodaFlavors={sodaFlavors}
        friesPriceEur={settings.friesServicePrice}
        rateBsEur={settings.rateBsEur}
        rateCopEur={settings.rateCopEur}
        storeOpen={settings.storeOpen}
        onClose={() => setSelectedItem(null)}
        onAddItems={handleAddItems}
      />

      <CheckoutDrawer
        open={checkoutOpen}
        items={cart}
        quickDrinks={drinksCatalog}
        storeOpen={settings.storeOpen}
        rateBsEur={settings.rateBsEur}
        rateCopEur={settings.rateCopEur}
        onClose={() => setCheckoutOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onQuickAddDrink={handleQuickAdd}
        onOrderSuccess={() => setCart([])}
      />
    </div>
  );
}
