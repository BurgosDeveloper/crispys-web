import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Gift, Minus, Plus, X } from "lucide-react";
import type { CartExtra, CartItem, FreeTopping, MenuItem } from "../types";
import { formatEur } from "../utils/format";
import { CrispyImage } from "./CrispyImage";

interface ProductModalProps {
  item: MenuItem | null;
  extrasCatalog: MenuItem[];
  freeToppings: FreeTopping[];
  friesPriceEur: number;
  storeOpen: boolean;
  onClose: () => void;
  onAdd: (cartItem: CartItem) => void;
}

export function ProductModal({
  item,
  extrasCatalog,
  freeToppings,
  friesPriceEur,
  storeOpen,
  onClose,
  onAdd,
}: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [withFries, setWithFries] = useState(false);
  const [extraQuantities, setExtraQuantities] = useState<Record<number, number>>({});

  useEffect(() => {
    setQuantity(1);
    setSelectedToppings([]);
    setWithFries(false);
    setExtraQuantities({});
  }, [item?.id]);

  if (!item) return null;

  const toggleTopping = (name: string) => {
    setSelectedToppings((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    );
  };

  const adjustExtra = (extraId: number, delta: number) => {
    setExtraQuantities((prev) => {
      const next = Math.max(0, Math.min(6, (prev[extraId] ?? 0) + delta));
      return { ...prev, [extraId]: next };
    });
  };

  const chosenExtras: CartExtra[] = extrasCatalog
    .filter((ex) => (extraQuantities[ex.id] ?? 0) > 0)
    .map((ex) => ({
      menuItemId: ex.id,
      name: ex.name,
      priceEur: ex.priceEur,
      quantity: extraQuantities[ex.id],
    }));

  const extrasUnit = chosenExtras.reduce((acc, ex) => acc + ex.priceEur * ex.quantity, 0);
  const friesUnit = item.supportsFries && withFries ? friesPriceEur : 0;
  const totalPrice = (item.priceEur + friesUnit + extrasUnit) * quantity;

  const handleAdd = () => {
    if (!item.available || !storeOpen) return;
    const uid = `${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    onAdd({
      uid,
      menuItemId: item.id,
      slug: item.slug,
      name: item.name,
      category: item.category,
      imageUrl: item.imageUrl,
      unitPriceEur: item.priceEur,
      quantity,
      freeToppings: item.supportsToppings ? selectedToppings : [],
      withFries: item.supportsFries ? withFries : false,
      friesPriceEur: item.supportsFries ? friesPriceEur : 0,
      extras: chosenExtras,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        key="product-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      >
        <motion.div
          key="product-sheet"
          initial={{ y: 70, opacity: 0, scale: 0.97 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 60, opacity: 0, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 360, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          className="clay-glass-overlay relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-[2rem] sm:rounded-[2rem]"
        >
          {/* Botón cerrar */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="clay-glass-soft absolute top-4 right-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#F4F1EA] hover:bg-white/15"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Contenido desplazable */}
          <div className="no-scrollbar overflow-y-auto p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <CrispyImage
                src={item.imageUrl}
                alt={item.name}
                width={480}
                className="aspect-square w-full shrink-0 rounded-3xl sm:w-40"
              />
              <div>
                {item.badge && (
                  <span className="clay-chip-active mb-2 inline-block rounded-full px-3 py-0.5 font-display text-xs font-bold">
                    {item.badge}
                  </span>
                )}
                <h2 className="font-display text-2xl font-bold text-[#F4F1EA]">
                  {item.name}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#C9C3B8]">
                  {item.description}
                </p>
                <p className="mt-2 font-display text-xl font-bold text-[#E8A824]">
                  {formatEur(item.priceEur)}
                </p>
              </div>
            </div>

            {/* Toppings gratis */}
            {item.supportsToppings && (
              <div className="mt-6">
                <div className="mb-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Gift className="h-4 w-4 text-[#E8A824]" />
                    <h3 className="font-display text-base font-bold text-[#F4F1EA]">
                      Toppings ¡GRATIS!
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#1E9B56]/20 px-2.5 py-0.5 text-xs font-semibold text-[#7AE5A6]">
                    0€ c/u
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {freeToppings.map((top) => {
                    const active = selectedToppings.includes(top.name);
                    return (
                      <motion.button
                        key={top.id}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => toggleTopping(top.name)}
                        className={`flex cursor-pointer items-center justify-between rounded-2xl px-3 py-2.5 text-left transition-all ${
                          active
                            ? "clay-chip-active"
                            : "clay-chip text-[#F4F1EA] hover:bg-white/10"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <CrispyImage
                            src={top.image}
                            alt={top.name}
                            width={96}
                            className="h-8 w-8 rounded-full"
                          />
                          <span className="text-sm font-semibold">{top.name}</span>
                        </div>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full ${
                            active ? "bg-[#141311] text-[#E8A824]" : "bg-white/10"
                          }`}
                        >
                          {active && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Servicio adicional de papas fritas +2€ */}
            {item.supportsFries && (
              <div className="mt-5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setWithFries((prev) => !prev)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-2xl p-3.5 text-left transition-all ${
                    withFries
                      ? "clay-chip-active"
                      : "clay-glass-soft hover:border-[#E8A824]/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CrispyImage
                      src="/images/menu/DSC_0994.jpg"
                      alt="Papas fritas"
                      width={120}
                      className="h-12 w-12 rounded-xl"
                    />
                    <div>
                      <p className="font-display text-sm font-bold">
                        ¿Sumar servicio de papas fritas?
                      </p>
                      <p
                        className={`text-xs ${
                          withFries ? "text-[#141311]/80" : "text-[#C9C3B8]"
                        }`}
                      >
                        Papas crujientes recién hechas (+{formatEur(friesPriceEur)})
                      </p>
                    </div>
                  </div>
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full font-bold ${
                      withFries
                        ? "bg-[#141311] text-[#E8A824]"
                        : "bg-white/10 text-[#F4F1EA]"
                    }`}
                  >
                    {withFries ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </div>
                </motion.button>
              </div>
            )}

            {/* Adicionales opcionales */}
            {(item.supportsToppings || item.category === "nuggets") &&
              extrasCatalog.length > 0 && (
                <div className="mt-5">
                  <h3 className="mb-2.5 font-display text-base font-bold text-[#F4F1EA]">
                    ¿Quieres algún adicional?
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {extrasCatalog.map((ex) => {
                      const q = extraQuantities[ex.id] ?? 0;
                      return (
                        <div
                          key={ex.id}
                          className="clay-glass-soft flex items-center justify-between rounded-2xl px-3 py-2"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#F4F1EA]">
                              {ex.name}
                            </p>
                            <p className="text-xs font-medium text-[#E8A824]">
                              +{formatEur(ex.priceEur)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => adjustExtra(ex.id, -1)}
                              aria-label={`Quitar ${ex.name}`}
                              className="clay-chip flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#F4F1EA]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-4 text-center text-sm font-bold text-[#F4F1EA]">
                              {q}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustExtra(ex.id, 1)}
                              aria-label={`Agregar ${ex.name}`}
                              className="clay-chip-active flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
          </div>

          {/* Barra inferior fija dentro del modal */}
          <div className="border-t border-white/10 bg-[#141417]/90 p-4 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <div className="clay-chip flex items-center gap-2 rounded-2xl px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Disminuir cantidad"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#F4F1EA] hover:bg-white/10"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center font-display text-base font-bold text-[#F4F1EA]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Aumentar cantidad"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#E8A824] hover:bg-white/10"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!item.available || !storeOpen}
                onClick={handleAdd}
                className="clay-btn-gold flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl py-3.5 font-display text-base font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                Agregar a mi pedido · {formatEur(totalPrice)}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
