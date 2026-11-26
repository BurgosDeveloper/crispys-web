import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Gift, Minus, Plus, Sparkles, X } from "lucide-react";
import type { CartExtra, CartItem, FreeTopping, MenuItem } from "../types";
import { formatEur } from "../utils/format";
import { CrispyImage } from "./CrispyImage";

const MAX_FREE_TOPPINGS = 3;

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
  const [limitBump, setLimitBump] = useState(false);
  const [withFries, setWithFries] = useState(false);
  const [extraQuantities, setExtraQuantities] = useState<Record<number, number>>({});

  useEffect(() => {
    setQuantity(1);
    setSelectedToppings([]);
    setLimitBump(false);
    setWithFries(false);
    setExtraQuantities({});
  }, [item?.id]);

  if (!item) return null;

  const toggleTopping = (name: string) => {
    setSelectedToppings((prev) => {
      if (prev.includes(name)) {
        return prev.filter((t) => t !== name);
      }
      if (prev.length >= MAX_FREE_TOPPINGS) {
        setLimitBump(true);
        setTimeout(() => setLimitBump(false), 450);
        return prev;
      }
      return [...prev, name];
    });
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

  const extrasCount = chosenExtras.reduce((acc, ex) => acc + ex.quantity, 0);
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
      freeToppings: item.supportsToppings
        ? selectedToppings.slice(0, MAX_FREE_TOPPINGS)
        : [],
      withFries: item.supportsFries ? withFries : false,
      friesPriceEur: item.supportsFries ? friesPriceEur : 0,
      extras: chosenExtras,
    });
    onClose();
  };

  const toppingsFull = selectedToppings.length >= MAX_FREE_TOPPINGS;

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
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative shrink-0">
                <CrispyImage
                  src={item.imageUrl}
                  alt={item.name}
                  width={480}
                  className="aspect-square w-full rounded-3xl sm:w-40"
                />
                {/* Mascota animada dentro del modal */}
                <img
                  src="/images/brand/crispys-mascot-sm.png"
                  alt="Mascota Crispys"
                  className="animate-mascot-float pointer-events-none absolute -bottom-2 -left-2 z-10 h-14 w-14"
                />
              </div>

              <div className="pr-8 sm:pr-6">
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

            {/* Toppings gratis (máximo 3) */}
            {item.supportsToppings && (
              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Gift className="h-4 w-4 text-[#E8A824]" />
                    <h3 className="font-display text-base font-bold text-[#F4F1EA]">
                      Toppings ¡GRATIS!
                    </h3>
                  </div>

                  <motion.div
                    animate={limitBump ? { scale: [1, 1.12, 1] } : {}}
                    transition={{ duration: 0.3 }}
                    className={`rounded-full px-3 py-0.5 font-display text-xs font-bold ${
                      toppingsFull
                        ? "bg-[#E8A824]/25 text-[#F2B93B] border border-[#E8A824]/45"
                        : "bg-[#1E9B56]/20 text-[#7AE5A6]"
                    }`}
                  >
                    {selectedToppings.length} / {MAX_FREE_TOPPINGS} gratis
                  </motion.div>
                </div>

                {/* Barra visual de 3 espacios */}
                <div className="mb-3 grid grid-cols-3 gap-1.5">
                  {[0, 1, 2].map((slot) => {
                    const filled = slot < selectedToppings.length;
                    return (
                      <div
                        key={slot}
                        className="h-1.5 overflow-hidden rounded-full bg-white/10"
                      >
                        <motion.div
                          initial={false}
                          animate={{ scaleX: filled ? 1 : 0 }}
                          transition={{ type: "spring", stiffness: 360, damping: 28 }}
                          style={{ transformOrigin: "left" }}
                          className="h-full w-full rounded-full bg-[#E8A824]"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {freeToppings.map((top) => {
                    const active = selectedToppings.includes(top.name);
                    const blocked = !active && toppingsFull;
                    return (
                      <motion.button
                        key={top.id}
                        type="button"
                        whileTap={blocked ? undefined : { scale: 0.97 }}
                        onClick={() => toggleTopping(top.name)}
                        aria-disabled={blocked}
                        className={`flex items-center justify-between rounded-2xl px-3 py-2.5 text-left transition-all ${
                          active
                            ? "clay-chip-active cursor-pointer"
                            : blocked
                            ? "clay-chip cursor-not-allowed text-[#C9C3B8]/45 opacity-45"
                            : "clay-chip cursor-pointer text-[#F4F1EA] hover:bg-white/10"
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

                {/* Motion Graphic tras elegir toppings */}
                <AnimatePresence>
                  {selectedToppings.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.98 }}
                      className="mt-2.5 flex items-center gap-2.5 rounded-2xl border border-[#1E9B56]/35 bg-[#1E9B56]/14 px-3.5 py-2"
                    >
                      <motion.div
                        animate={{ rotate: [0, 12, -10, 0], scale: [1, 1.15, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="text-[#7AE5A6]"
                      >
                        <Sparkles className="h-4 w-4" />
                      </motion.div>
                      <p className="text-xs font-semibold text-[#7AE5A6]">
                        {toppingsFull
                          ? "¡Listo! Ya elegiste tus 3 toppings gratis (toca uno para cambiarlo)"
                          : `Llevas ${selectedToppings.length} de 3 gratis · puedes sumar ${
                              MAX_FREE_TOPPINGS - selectedToppings.length
                            } más sin costo`}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Servicio adicional de papas fritas +2€ */}
            {item.supportsFries && (
              <div className="mt-5 space-y-2">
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

                {/* Motion Graphic SVG de papas calientes con vapor al activarlo */}
                <AnimatePresence>
                  {withFries && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="flex items-center gap-3 rounded-2xl border border-[#E8A824]/35 bg-[#E8A824]/12 px-3.5 py-2"
                    >
                      <svg viewBox="0 0 36 36" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
                        {[12, 18, 24].map((x, idx) => (
                          <motion.path
                            key={x}
                            d={`M${x} 13 C ${x - 2} 9, ${x + 2} 6, ${x} 3`}
                            stroke="#F2B93B"
                            strokeWidth="2"
                            strokeLinecap="round"
                            animate={{ y: [2, -2, 2], opacity: [0.4, 1, 0.4] }}
                            transition={{ duration: 1.4, delay: idx * 0.25, repeat: Infinity }}
                          />
                        ))}
                        <path d="M10 16H26L24 31H12L10 16Z" fill="#E8A824" />
                        <rect x="13" y="12" width="2.5" height="5" rx="1" fill="#F4F1EA" />
                        <rect x="17" y="11" width="2.5" height="6" rx="1" fill="#F4F1EA" />
                        <rect x="21" y="12" width="2.5" height="5" rx="1" fill="#F4F1EA" />
                      </svg>
                      <p className="text-xs font-semibold text-[#F2B93B]">
                        ¡Perfecto! Van con cajita de papas crujientes recién hechas
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Adicionales opcionales */}
            {(item.supportsToppings || item.category === "nuggets") &&
              extrasCatalog.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#F4F1EA]">
                      ¿Quieres algún adicional?
                    </h3>
                    {extrasCount > 0 && (
                      <motion.span
                        key={extrasCount}
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        className="clay-chip-active rounded-full px-2.5 py-0.5 font-display text-[11px] font-bold"
                      >
                        +{extrasCount} sumado{extrasCount > 1 ? "s" : ""}
                      </motion.span>
                    )}
                  </div>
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
          <div className="border-t border-white/10 bg-[#141417]/95 p-4 sm:px-6">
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
