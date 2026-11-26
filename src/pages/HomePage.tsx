import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import type {
  CartItem,
  CategoryKey,
  FreeTopping,
  MenuItem,
  StoreSettings,
} from "../types";
import { getCartTotals } from "../utils/format";
import { trackEvent } from "../utils/tracking";
import { CategoryTabs } from "../components/CategoryTabs";
import { CheckoutDrawer } from "../components/CheckoutDrawer";
import { FloatingWhatsAppBar } from "../components/FloatingWhatsAppBar";
import { HeroShowcase } from "../components/HeroShowcase";
import { MenuCard } from "../components/MenuCard";
import { PhotoGalleryStrip } from "../components/PhotoGalleryStrip";
import { ProductModal } from "../components/ProductModal";
import { SplashIntro } from "../components/SplashIntro";

const SECTION_TITLES: Record<Exclude<CategoryKey, "all">, string> = {
  burgers: "Hamburguesas Clásicas",
  specials: "Especiales de la Casa",
  nuggets: "Nuggets con Papas",
  extras: "Adicionales",
  drinks: "Bebidas Frías",
};

const SECTION_ORDER: Array<Exclude<CategoryKey, "all">> = [
  "burgers",
  "specials",
  "nuggets",
  "extras",
  "drinks",
];

export function HomePage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [freeToppings, setFreeToppings] = useState<FreeTopping[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({
    storeOpen: true,
    closedMessage: "",
    whatsappNumber: "584247233577",
    friesServicePrice: 2,
    announcementText: "Toppings gratis en todas tus hamburguesas",
  });
  const [loading, setLoading] = useState(true);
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
        if (data.settings) setSettings(data.settings);
      })
      .catch(() => {
        setLoadError("No pudimos mostrar el menú ahora. Recarga la página.");
      })
      .finally(() => setLoading(false));
  }, []);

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

  const handleAddToCart = useCallback((newItem: CartItem) => {
    trackEvent("add_to_cart", newItem.slug);
    setCart((prev) => [...prev, newItem]);
    showToast(`Agregaste ${newItem.name} a tu pedido`);
  }, [showToast]);

  const handleQuickAdd = useCallback((item: MenuItem) => {
    if (!item.available || !settings.storeOpen) return;
    trackEvent("add_to_cart", item.slug);
    setCart((prev) => {
      const existing = prev.find(
        (c) =>
          c.menuItemId === item.id &&
          c.freeToppings.length === 0 &&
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
          withFries: false,
          friesPriceEur: 0,
          extras: [],
        },
      ];
    });
    showToast(`+1 ${item.name} agregado`);
  }, [settings.storeOpen, showToast]);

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

  const handleBottomWhatsAppClick = () => {
    if (cart.length === 0) {
      menuRef.current?.scrollIntoView({ behavior: "smooth" });
      showToast("Elige lo que te provoca del menú");
      return;
    }
    trackEvent("open_cart");
    setCheckoutOpen(true);
  };

  const visibleSections =
    activeCategory === "all"
      ? SECTION_ORDER
      : [activeCategory];

  return (
    <div className="min-h-screen pb-32">
      <SplashIntro />

      <HeroShowcase
        settings={settings}
        freeToppings={freeToppings}
        onExploreMenu={() => menuRef.current?.scrollIntoView({ behavior: "smooth" })}
      />

      <div ref={menuRef} className="pt-2">
        <CategoryTabs active={activeCategory} onChange={setActiveCategory} />
      </div>

      {/* Aviso flotante amigable al agregar */}
      {toastMsg && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="clay-chip-active fixed right-4 bottom-24 z-40 rounded-2xl px-4 py-2.5 font-display text-xs font-bold shadow-xl sm:right-8 sm:text-sm"
        >
          {toastMsg}
        </motion.div>
      )}

      <main className="mx-auto mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="clay-glass-card h-80 rounded-[1.75rem] p-3"
              >
                <div className="skeleton-shimmer h-48 rounded-[1.35rem]" />
                <div className="skeleton-shimmer mt-4 h-5 w-1/2 rounded-lg" />
                <div className="skeleton-shimmer mt-2 h-3 w-5/6 rounded-lg" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="clay-glass-card rounded-3xl p-8 text-center">
            <p className="font-display text-lg font-bold text-[#F4F1EA]">
              {loadError}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="clay-btn-gold mt-4 cursor-pointer rounded-2xl px-5 py-2.5 font-display text-sm font-bold"
            >
              Intentar de nuevo
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {visibleSections.map((secKey) => {
              const secItems = items.filter((i) => i.category === secKey);
              if (secItems.length === 0) return null;
              return (
                <section key={secKey} className="menu-section-opt">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold text-[#F4F1EA]">
                      {SECTION_TITLES[secKey]}
                    </h2>
                    <span className="clay-chip rounded-full px-3 py-1 text-xs font-semibold text-[#C9C3B8]">
                      {secItems.length} opciones
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {secItems.map((item) => (
                      <MenuCard
                        key={item.id}
                        item={item}
                        qtyInCart={qtyByMenuId[item.id] ?? 0}
                        storeOpen={settings.storeOpen}
                        onSelect={handleOpenProduct}
                        onQuickAdd={handleQuickAdd}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      <PhotoGalleryStrip />

      <footer className="mx-auto mt-12 max-w-6xl px-4 pb-6 text-center text-xs text-[#C9C3B8]/70">
        <p>Crispys · Precios en € · Pedidos directo por WhatsApp</p>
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
        freeToppings={freeToppings}
        friesPriceEur={settings.friesServicePrice}
        storeOpen={settings.storeOpen}
        onClose={() => setSelectedItem(null)}
        onAdd={handleAddToCart}
      />

      <CheckoutDrawer
        open={checkoutOpen}
        items={cart}
        quickDrinks={drinksCatalog}
        storeOpen={settings.storeOpen}
        onClose={() => setCheckoutOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onQuickAddDrink={handleQuickAdd}
        onOrderSuccess={() => setCart([])}
      />
    </div>
  );
}
