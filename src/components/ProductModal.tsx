import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Minus, Plus, X } from "lucide-react";
import type {
  CartExtra,
  CartItem,
  FreeTopping,
  MenuItem,
  SodaFlavor,
} from "../types";
import {
  formatBs,
  formatCop,
  formatEur,
  getRemovableIngredients,
  toBs,
  toCop,
} from "../utils/format";
import { CrispyImage } from "./CrispyImage";

const MAX_FREE_TOPPINGS = 2;

interface ProductModalProps {
  item: MenuItem | null;
  extrasCatalog: MenuItem[];
  drinksCatalog: MenuItem[];
  freeToppings: FreeTopping[];
  sodaFlavors: SodaFlavor[];
  friesPriceEur: number;
  rateBsEur: number;
  rateCopEur: number;
  storeOpen: boolean;
  onClose: () => void;
  onAddItems: (cartItems: CartItem[]) => void;
}

export function ProductModal({
  item,
  extrasCatalog,
  drinksCatalog,
  freeToppings,
  sodaFlavors,
  friesPriceEur,
  rateBsEur,
  rateCopEur,
  storeOpen,
  onClose,
  onAddItems,
}: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([]);
  const [withFries, setWithFries] = useState(false);
  const [extraQuantities, setExtraQuantities] = useState<Record<number, number>>({});
  const [drinkQuantities, setDrinkQuantities] = useState<Record<number, number>>({});
  const [selectedFlavor, setSelectedFlavor] = useState("");
  const [drinkFlavors, setDrinkFlavors] = useState<Record<number, string>>({});
  const [note, setNote] = useState("");
  const [limitBump, setLimitBump] = useState(false);

  const availableFlavors = useMemo(
    () => sodaFlavors.filter((f) => f.available !== false),
    [sodaFlavors]
  );

  useEffect(() => {
    setQuantity(1);
    setSelectedToppings([]);
    setRemovedIngredients([]);
    setWithFries(false);
    setExtraQuantities({});
    setDrinkQuantities({});
    setSelectedFlavor(availableFlavors[0]?.name ?? "");
    setDrinkFlavors({});
    setNote("");
    setLimitBump(false);
  }, [item?.id, availableFlavors]);

  const removableList = useMemo(() => {
    if (!item || !item.supportsToppings) return [];
    return getRemovableIngredients(item.description);
  }, [item]);

  if (!item) return null;

  const toggleTopping = (name: string) => {
    setSelectedToppings((prev) => {
      if (prev.includes(name)) return prev.filter((t) => t !== name);
      if (prev.length >= MAX_FREE_TOPPINGS) {
        setLimitBump(true);
        setTimeout(() => setLimitBump(false), 400);
        return prev;
      }
      return [...prev, name];
    });
  };

  const toggleRemoved = (label: string) => {
    setRemovedIngredients((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  };

  const adjustExtra = (extraId: number, delta: number) => {
    setExtraQuantities((prev) => ({
      ...prev,
      [extraId]: Math.max(0, Math.min(6, (prev[extraId] ?? 0) + delta)),
    }));
  };

  const adjustDrink = (drink: MenuItem, delta: number) => {
    setDrinkQuantities((prev) => {
      const next = Math.max(0, Math.min(10, (prev[drink.id] ?? 0) + delta));
      if (next > 0 && drink.requiresFlavor && !drinkFlavors[drink.id]) {
        const defaultFlavor = availableFlavors[0]?.name ?? "";
        if (defaultFlavor) {
          setDrinkFlavors((fPrev) => ({ ...fPrev, [drink.id]: defaultFlavor }));
        }
      }
      return {
        ...prev,
        [drink.id]: next,
      };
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

  const chosenDrinks = drinksCatalog
    .filter((d) => (drinkQuantities[d.id] ?? 0) > 0)
    .map((d) => ({ drink: d, qty: drinkQuantities[d.id] }));

  const extrasUnit = chosenExtras.reduce(
    (acc, ex) => acc + ex.priceEur * ex.quantity,
    0
  );
  const friesUnit = item.supportsFries && withFries ? friesPriceEur : 0;
  const mainUnitTotal = item.priceEur + friesUnit + extrasUnit;
  const drinksTotal = chosenDrinks.reduce(
    (acc, d) => acc + d.drink.priceEur * d.qty,
    0
  );
  const grandTotal = mainUnitTotal * quantity + drinksTotal;

  const toppingsFull = selectedToppings.length >= MAX_FREE_TOPPINGS;
  const showDrinkUpsell =
    (item.supportsToppings || item.category === "nuggets") &&
    drinksCatalog.length > 0;

  const flavorMissing =
    Boolean(item.requiresFlavor) &&
    (!selectedFlavor || availableFlavors.length === 0);

  const upsellFlavorMissing = chosenDrinks.some(
    (d) =>
      d.drink.requiresFlavor &&
      (availableFlavors.length === 0 ||
        !(drinkFlavors[d.drink.id] || availableFlavors[0]?.name))
  );

  const handleConfirm = () => {
    if (!item.available || !storeOpen || flavorMissing || upsellFlavorMissing) return;
    const now = Date.now();
    const batch: CartItem[] = [
      {
        uid: `${item.id}-${now}-${Math.random().toString(36).slice(2, 6)}`,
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
        removedIngredients: item.supportsToppings ? removedIngredients : [],
        note: note.trim(),
        flavor: item.requiresFlavor ? selectedFlavor : "",
        withFries: item.supportsFries ? withFries : false,
        friesPriceEur: item.supportsFries ? friesPriceEur : 0,
        extras: chosenExtras,
      },
    ];

    for (const d of chosenDrinks) {
      const chosenDrinkFlavor = d.drink.requiresFlavor
        ? drinkFlavors[d.drink.id] || availableFlavors[0]?.name || ""
        : "";
      batch.push({
        uid: `${d.drink.id}-${now}-${Math.random().toString(36).slice(2, 6)}`,
        menuItemId: d.drink.id,
        slug: d.drink.slug,
        name: d.drink.name,
        category: d.drink.category,
        imageUrl: d.drink.imageUrl,
        unitPriceEur: d.drink.priceEur,
        quantity: d.qty,
        freeToppings: [],
        removedIngredients: [],
        note: "",
        flavor: chosenDrinkFlavor,
        withFries: false,
        friesPriceEur: 0,
        extras: [],
      });
    }

    onAddItems(batch);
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
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-5"
      >
        <motion.div
          key="product-dialog"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          className="relative flex max-h-[92vh] w-full max-w-[980px] flex-col overflow-hidden rounded-t-[10px] bg-white text-[#1F1F1F] shadow-2xl sm:grid sm:max-h-[88vh] sm:grid-cols-12 sm:rounded-[8px]"
        >
          {/* Botón cerrar arriba derecha */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute top-3.5 right-3.5 z-30 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F2F2F5] text-[#303030] transition-colors hover:bg-[#E4E4E9]"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Columna izquierda: Foto de estudio 1:1 en escritorio */}
          <div className="bg-[#FAFAFA] p-4 sm:col-span-5 sm:flex sm:items-center sm:justify-center sm:border-r sm:border-[#E3E3E6] sm:p-6">
            <CrispyImage
              src={item.imageUrl}
              alt={item.name}
              width={560}
              className="mx-auto aspect-square w-full max-w-[260px] rounded-[4px] border border-[#EAEAEF] sm:max-w-full"
            />
          </div>

          {/* Columna derecha: Información + opciones + barra inferior */}
          <div className="flex min-h-0 flex-1 flex-col sm:col-span-7">
            <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              <div className="pr-8">
                {item.badge && (
                  <span className="mb-1.5 inline-block rounded-[3px] border-l-2 border-[#E8A824] bg-[#F7F7F8] px-2 py-0.5 text-[11px] font-bold text-[#303030]">
                    {item.badge}
                  </span>
                )}
                <h2 className="text-xl font-extrabold tracking-tight text-[#1F1F1F] sm:text-2xl">
                  {item.name}
                </h2>
                <p className="tabular-nums mt-1 text-xl font-extrabold text-[#1F1F1F]">
                  {formatEur(item.priceEur)}
                </p>
                <p className="tabular-nums text-xs font-medium text-[#6B6B6B]">
                  {formatBs(toBs(item.priceEur, rateBsEur))} ·{" "}
                  {formatCop(toCop(item.priceEur, rateCopEur))}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#6B6B6B]">
                  {item.description}
                </p>
              </div>

              {/* 0. Selector de sabor para refrescos */}
              {item.requiresFlavor && (
                <div className="opt-box">
                  <div className="flex items-center justify-between border-b border-[#E3E3E6] bg-[#FAFAFA] px-3.5 py-2.5">
                    <div>
                      <h3 className="text-[13.5px] font-bold text-[#1F1F1F]">
                        Elige el sabor de tu refresco
                      </h3>
                      <p className="text-[11.5px] text-[#6B6B6B]">
                        Selecciona 1 sabor disponible
                      </p>
                    </div>
                    <span className="rounded-[4px] bg-[#E8A824] px-2 py-0.5 text-[11px] font-bold text-[#171717]">
                      Obligatorio
                    </span>
                  </div>

                  {availableFlavors.length === 0 ? (
                    <p className="px-3.5 py-3 text-xs font-medium text-[#CF1818]">
                      Por ahora no tenemos sabores disponibles para este refresco.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 p-3">
                      {availableFlavors.map((fl) => {
                        const active = selectedFlavor === fl.name;
                        return (
                          <button
                            key={fl.id}
                            type="button"
                            onClick={() => setSelectedFlavor(fl.name)}
                            className={`flex cursor-pointer items-center justify-between rounded-[4px] border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                              active
                                ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                                : "border-[#D4D4D8] bg-white text-[#222222] hover:border-[#171717]/45"
                            }`}
                          >
                            <span>{fl.name}</span>
                            {active && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 1. Máximo 2 adicionales GRATIS */}
              {item.supportsToppings && (
                <div className="opt-box">
                  <div className="flex items-center justify-between border-b border-[#E3E3E6] bg-[#FAFAFA] px-3.5 py-2.5">
                    <div>
                      <h3 className="text-[13.5px] font-bold text-[#1F1F1F]">
                        Adicionales ¡GRATIS!
                      </h3>
                      <p className="text-[11.5px] text-[#6B6B6B]">
                        Elige máximo 2 opciones sin costo
                      </p>
                    </div>
                    <motion.span
                      animate={limitBump ? { scale: [1, 1.12, 1] } : {}}
                      className={`tabular-nums rounded-[4px] px-2 py-0.5 text-xs font-bold ${
                        toppingsFull
                          ? "bg-[#E8A824] text-[#171717]"
                          : "bg-[#EAEAEF] text-[#303030]"
                      }`}
                    >
                      {selectedToppings.length} / {MAX_FREE_TOPPINGS}
                    </motion.span>
                  </div>

                  <div className="divide-y divide-[#E3E3E6]">
                    {freeToppings.map((top) => {
                      const active = selectedToppings.includes(top.name);
                      const blocked = !active && toppingsFull;
                      return (
                        <button
                          key={top.id}
                          type="button"
                          onClick={() => toggleTopping(top.name)}
                          aria-disabled={blocked}
                          className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm transition-colors ${
                            blocked
                              ? "cursor-not-allowed opacity-45"
                              : "cursor-pointer hover:bg-[#FAFAFA]"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                                active
                                  ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                                  : "border-[#C4C4CA] bg-white"
                              }`}
                            >
                              {active && <Check className="h-3 w-3 stroke-[3]" />}
                            </span>
                            <span className="font-medium text-[#222222]">{top.name}</span>
                          </div>
                          <span className="tabular-nums text-xs font-semibold text-[#1E9B56]">
                            Gratis
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. Quitar vegetales / ingredientes */}
              {removableList.length > 0 && (
                <div className="opt-box">
                  <div className="flex items-center justify-between border-b border-[#E3E3E6] bg-[#FAFAFA] px-3.5 py-2.5">
                    <div>
                      <h3 className="text-[13.5px] font-bold text-[#1F1F1F]">
                        ¿Deseas quitar algún ingrediente?
                      </h3>
                      <p className="text-[11.5px] text-[#6B6B6B]">
                        Marca lo que prefieras retirar de tu burger
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#6B6B6B]">
                      Opcional
                    </span>
                  </div>

                  <div className="grid grid-cols-1 divide-y divide-[#E3E3E6] sm:grid-cols-2 sm:divide-y-0">
                    {removableList.map((label) => {
                      const checked = removedIngredients.includes(label);
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => toggleRemoved(label)}
                          className="flex cursor-pointer items-center gap-2.5 border-b border-[#E3E3E6] px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-[#FAFAFA]"
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                              checked
                                ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                                : "border-[#C4C4CA] bg-white"
                            }`}
                          >
                            {checked && <Check className="h-3 w-3 stroke-[3]" />}
                          </span>
                          <span
                            className={`text-[13px] ${
                              checked
                                ? "font-semibold text-[#171717]"
                                : "text-[#303030]"
                            }`}
                          >
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. Servicio de papas fritas +2€ */}
              {item.supportsFries && (
                <div className="opt-box">
                  <button
                    type="button"
                    onClick={() => setWithFries((prev) => !prev)}
                    className="flex w-full cursor-pointer items-center justify-between px-3.5 py-3 text-left transition-colors hover:bg-[#FAFAFA]"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                          withFries
                            ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                            : "border-[#C4C4CA] bg-white"
                        }`}
                      >
                        {withFries && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <div>
                        <p className="text-[13.5px] font-bold text-[#1F1F1F]">
                          ¿Deseas adicionar papas fritas?
                        </p>
                        <p className="text-[11.5px] text-[#6B6B6B]">
                          Servicio adicional de papas crujientes
                        </p>
                      </div>
                    </div>
                    <span className="tabular-nums text-xs font-bold text-[#1F1F1F]">
                      +{formatEur(friesPriceEur)}
                    </span>
                  </button>
                </div>
              )}

              {/* 4. Adicionales extras */}
              {(item.supportsToppings || item.category === "nuggets") &&
                extrasCatalog.length > 0 && (
                  <div className="opt-box">
                    <div className="flex items-center justify-between border-b border-[#E3E3E6] bg-[#FAFAFA] px-3.5 py-2.5">
                      <h3 className="text-[13.5px] font-bold text-[#1F1F1F]">
                        Extras
                      </h3>
                      <span className="text-[11px] font-semibold text-[#6B6B6B]">
                        Opcional
                      </span>
                    </div>
                    <div className="divide-y divide-[#E3E3E6]">
                      {extrasCatalog.map((ex) => {
                        const q = extraQuantities[ex.id] ?? 0;
                        return (
                          <div
                            key={ex.id}
                            className="flex items-center justify-between px-3.5 py-2.5"
                          >
                            <div>
                              <p className="text-[13.5px] font-medium text-[#222222]">
                                {ex.name}
                              </p>
                              <p className="tabular-nums text-xs text-[#6B6B6B]">
                                +{formatEur(ex.priceEur)}
                              </p>
                            </div>
                            <div className="flex items-center rounded-[4px] border border-[#D4D4D8] bg-white">
                              <button
                                type="button"
                                onClick={() => adjustExtra(ex.id, -1)}
                                aria-label={`Quitar ${ex.name}`}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#303030] hover:bg-[#F4F4F6]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="tabular-nums w-6 text-center text-xs font-bold text-[#171717]">
                                {q}
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustExtra(ex.id, 1)}
                                aria-label={`Sumar ${ex.name}`}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#303030] hover:bg-[#F4F4F6]"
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

              {/* 5. Bebidas ahí mismo al pedir hamburguesa/nuggets */}
              {showDrinkUpsell && (
                <div className="opt-box">
                  <div className="flex items-center justify-between border-b border-[#E3E3E6] bg-[#FAFAFA] px-3.5 py-2.5">
                    <div>
                      <h3 className="text-[13.5px] font-bold text-[#1F1F1F]">
                        ¿Deseas agregar alguna bebida con tu pedido?
                      </h3>
                      <p className="text-[11.5px] text-[#6B6B6B]">
                        Súmala directo aquí para ahorrar tiempo
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#6B6B6B]">
                      Opcional
                    </span>
                  </div>
                  <div className="divide-y divide-[#E3E3E6]">
                    {drinksCatalog.map((drink) => {
                      const q = drinkQuantities[drink.id] ?? 0;
                      const currentFlavor =
                        drinkFlavors[drink.id] || availableFlavors[0]?.name || "";
                      const flavorUnavailable =
                        Boolean(drink.requiresFlavor) && availableFlavors.length === 0;
                      return (
                        <div key={drink.id} className="px-3.5 py-2.5">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-[13.5px] font-medium text-[#222222]">
                                {drink.name}
                              </p>
                              <p className="tabular-nums text-xs text-[#6B6B6B]">
                                +{formatEur(drink.priceEur)}
                              </p>
                            </div>
                            <div className="flex items-center rounded-[4px] border border-[#D4D4D8] bg-white">
                              <button
                                type="button"
                                onClick={() => adjustDrink(drink, -1)}
                                aria-label={`Quitar ${drink.name}`}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#303030] hover:bg-[#F4F4F6]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="tabular-nums w-6 text-center text-xs font-bold text-[#171717]">
                                {q}
                              </span>
                              <button
                                type="button"
                                disabled={flavorUnavailable}
                                onClick={() => adjustDrink(drink, 1)}
                                aria-label={`Sumar ${drink.name}`}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#303030] hover:bg-[#F4F4F6] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {q > 0 && drink.requiresFlavor && availableFlavors.length > 0 && (
                            <div className="mt-2.5 border-t border-[#F0F0F3] pt-2">
                              <p className="mb-1.5 text-[11px] font-semibold text-[#6B6B6B]">
                                Sabor de {drink.name}:
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {availableFlavors.map((fl) => {
                                  const active = currentFlavor === fl.name;
                                  return (
                                    <button
                                      key={fl.id}
                                      type="button"
                                      onClick={() =>
                                        setDrinkFlavors((prev) => ({
                                          ...prev,
                                          [drink.id]: fl.name,
                                        }))
                                      }
                                      className={`cursor-pointer rounded-[4px] border px-2 py-1 text-[11px] font-semibold transition-colors ${
                                        active
                                          ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                                          : "border-[#D4D4D8] bg-[#FAFAFA] text-[#303030] hover:border-[#171717]/40"
                                      }`}
                                    >
                                      {fl.name}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 6. Campo de nota específico para este plato */}
              <div>
                <label
                  htmlFor="product-note"
                  className="mb-1.5 block text-[13px] font-bold text-[#1F1F1F]"
                >
                  Nota para tu pedido (opcional)
                </label>
                <textarea
                  id="product-note"
                  rows={2}
                  maxLength={160}
                  placeholder="Ej: Bien cocida, salsas aparte, sin sal..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-[4px] border border-[#E3E3E6] bg-white px-3 py-2 text-sm text-[#1F1F1F] placeholder-[#9E9EA8] focus:border-[#E8A824] focus:outline-none"
                />
              </div>
            </div>

            {/* Barra inferior fija dentro del modal */}
            <div className="border-t border-[#E3E3E6] bg-white px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-[46px] items-center rounded-[4px] border border-[#D4D4D8] bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Disminuir cantidad"
                    className="flex h-full w-10 cursor-pointer items-center justify-center text-[#303030] hover:bg-[#F4F4F6]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="tabular-nums w-8 text-center text-sm font-bold text-[#171717]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Aumentar cantidad"
                    className="flex h-full w-10 cursor-pointer items-center justify-center text-[#303030] hover:bg-[#F4F4F6]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!item.available || !storeOpen || flavorMissing || upsellFlavorMissing}
                  onClick={handleConfirm}
                  className="store-btn-dark tabular-nums flex h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 px-4 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Agregar</span>
                  <span className="text-[#E8A824]">{formatEur(grandTotal)}</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
