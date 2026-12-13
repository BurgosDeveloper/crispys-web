import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeftRight, Check, Copy, Minus, Plus, X } from "lucide-react";
import type {
  CartExtra,
  CartItem,
  FreeTopping,
  MenuItem,
  ProteinOption,
  SodaFlavor,
} from "../types";
import {
  formatBs,
  formatCop,
  formatEur,
  getRemovableIngredients,
  mergeCartItems,
  toBs,
  toCop,
} from "../utils/format";
import { CrispyImage } from "./CrispyImage";

const MAX_FREE_TOPPINGS = 2;

interface UnitDraft {
  selectedToppings: string[];
  removedIngredients: string[];
  selectedProteins: string[];
  withFries: boolean;
  extraQuantities: Record<number, number>;
  selectedFlavor: string;
  note: string;
}

function createEmptyUnit(
  defaultFlavor: string,
  defaultProteins: string[] = []
): UnitDraft {
  return {
    selectedToppings: [],
    removedIngredients: [],
    selectedProteins: [...defaultProteins],
    withFries: false,
    extraQuantities: {},
    selectedFlavor: defaultFlavor,
    note: "",
  };
}

function hasProteinSwap(selected: string[], defaults: string[]): boolean {
  if (defaults.length === 0) return false;
  return defaults.some(
    (def, idx) => (selected[idx] ?? def).toLowerCase() !== def.toLowerCase()
  );
}

function getUnitSummary(unit: UnitDraft, defaultProteins: string[]): string {
  const parts: string[] = [];
  if (hasProteinSwap(unit.selectedProteins, defaultProteins)) {
    parts.push("Cambio prot.");
  }
  if (unit.selectedToppings.length > 0) {
    parts.push(`${unit.selectedToppings.length} gratis`);
  }
  if (unit.removedIngredients.length > 0) {
    parts.push(`-${unit.removedIngredients.length} ing.`);
  }
  if (unit.withFries) {
    parts.push("+Papas");
  }
  const extrasCount = Object.values(unit.extraQuantities).reduce(
    (acc, q) => acc + q,
    0
  );
  if (extrasCount > 0) {
    parts.push(`+${extrasCount} ext.`);
  }
  if (unit.note.trim()) {
    parts.push("Nota");
  }
  return parts.length > 0 ? parts.slice(0, 2).join(" · ") : "Estándar";
}

interface ProductModalProps {
  item: MenuItem | null;
  extrasCatalog: MenuItem[];
  drinksCatalog: MenuItem[];
  freeToppings: FreeTopping[];
  proteins: ProteinOption[];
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
  proteins,
  sodaFlavors,
  friesPriceEur,
  rateBsEur,
  rateCopEur,
  storeOpen,
  onClose,
  onAddItems,
}: ProductModalProps) {
  const availableFlavors = useMemo(
    () => sodaFlavors.filter((f) => f.available !== false),
    [sodaFlavors]
  );

  const availableProteins = useMemo(
    () => proteins.filter((p) => p.available !== false),
    [proteins]
  );

  const defaultProteins = useMemo(
    () => item?.defaultProteins ?? [],
    [item]
  );

  const [units, setUnits] = useState<UnitDraft[]>(() => [
    createEmptyUnit(availableFlavors[0]?.name ?? "", defaultProteins),
  ]);
  const [activeUnitIdx, setActiveUnitIdx] = useState(0);
  const [editingProteinSlot, setEditingProteinSlot] = useState<number | null>(null);
  const [simpleQuantity, setSimpleQuantity] = useState(1);
  const [drinkQuantities, setDrinkQuantities] = useState<Record<number, number>>({});
  const [drinkFlavors, setDrinkFlavors] = useState<Record<number, string[]>>({});
  const [limitBump, setLimitBump] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const defaultFlavor = availableFlavors[0]?.name ?? "";
    setUnits([createEmptyUnit(defaultFlavor, defaultProteins)]);
    setActiveUnitIdx(0);
    setEditingProteinSlot(null);
    setSimpleQuantity(1);
    setDrinkQuantities({});
    setDrinkFlavors({});
    setLimitBump(false);
  }, [item?.id, availableFlavors, defaultProteins]);

  const removableList = useMemo(() => {
    if (!item || !item.supportsToppings) return [];
    return getRemovableIngredients(item.description);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [item]);

  if (!item) return null;

  const isBurgerOrNuggets =
    item.supportsToppings || item.supportsFries || item.category === "nuggets";
  const isMultiUnitCustomizable =
    isBurgerOrNuggets || Boolean(item.requiresFlavor);
  const unitLabel = item.category === "nuggets" ? "Nuggets" : "Burger";

  const quantity = isMultiUnitCustomizable ? units.length : simpleQuantity;
  const safeActiveIdx = Math.min(activeUnitIdx, Math.max(0, units.length - 1));
  const activeUnit = units[safeActiveIdx] ?? units[0];

  const updateActiveUnit = (updater: (cur: UnitDraft) => UnitDraft) => {
    setUnits((prev) =>
      prev.map((u, idx) => (idx === safeActiveIdx ? updater(u) : u))
    );
  };

  const adjustMainQuantity = (delta: number) => {
    if (!isMultiUnitCustomizable) {
      setSimpleQuantity((q) => Math.max(1, Math.min(20, q + delta)));
      return;
    }

    if (delta > 0) {
      if (units.length >= 20) return;
      const defaultFlavor = availableFlavors[0]?.name ?? "";
      const nextLen = units.length + 1;
      setUnits((prev) => [...prev, createEmptyUnit(defaultFlavor, defaultProteins)]);
      setActiveUnitIdx(nextLen - 1);
      setEditingProteinSlot(null);
      if (isBurgerOrNuggets) {
        scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else if (delta < 0 && units.length > 1) {
      const nextLen = units.length - 1;
      setUnits((prev) => prev.slice(0, nextLen));
      setActiveUnitIdx((idx) => Math.min(idx, nextLen - 1));
      setEditingProteinSlot(null);
    }
  };

  const copyFirstToAll = () => {
    setUnits((prev) => {
      const first = prev[0];
      if (!first) return prev;
      return prev.map((_, idx) =>
        idx === 0
          ? first
          : {
              ...first,
              selectedToppings: [...first.selectedToppings],
              removedIngredients: [...first.removedIngredients],
              selectedProteins: [...first.selectedProteins],
              extraQuantities: { ...first.extraQuantities },
            }
      );
    });
  };

  const selectProteinForSlot = (slotIdx: number, proteinName: string) => {
    updateActiveUnit((u) => {
      const next = [...u.selectedProteins];
      while (next.length < defaultProteins.length) {
        next.push(defaultProteins[next.length] ?? "");
      }
      next[slotIdx] = proteinName;
      return { ...u, selectedProteins: next };
    });
    setEditingProteinSlot(null);
  };

  const toggleTopping = (name: string) => {
    const already = activeUnit.selectedToppings.includes(name);
    if (!already && activeUnit.selectedToppings.length >= MAX_FREE_TOPPINGS) {
      setLimitBump(true);
      setTimeout(() => setLimitBump(false), 400);
      return;
    }
    updateActiveUnit((u) => ({
      ...u,
      selectedToppings: already
        ? u.selectedToppings.filter((t) => t !== name)
        : [...u.selectedToppings, name],
    }));
  };

  const toggleRemoved = (label: string) => {
    updateActiveUnit((u) => ({
      ...u,
      removedIngredients: u.removedIngredients.includes(label)
        ? u.removedIngredients.filter((x) => x !== label)
        : [...u.removedIngredients, label],
    }));
  };

  const adjustExtra = (extraId: number, delta: number) => {
    updateActiveUnit((u) => ({
      ...u,
      extraQuantities: {
        ...u.extraQuantities,
        [extraId]: Math.max(0, Math.min(6, (u.extraQuantities[extraId] ?? 0) + delta)),
      },
    }));
  };

  const adjustDrink = (drink: MenuItem, delta: number) => {
    const current = drinkQuantities[drink.id] ?? 0;
    const next = Math.max(0, Math.min(10, current + delta));
    setDrinkQuantities((prev) => ({
      ...prev,
      [drink.id]: next,
    }));

    if (drink.requiresFlavor) {
      const defaultFlavor = availableFlavors[0]?.name ?? "";
      setDrinkFlavors((prev) => {
        const curArr = prev[drink.id] ?? [];
        if (next === 0) {
          return { ...prev, [drink.id]: [] };
        }
        if (next > curArr.length) {
          const added = Array.from(
            { length: next - curArr.length },
            () => defaultFlavor
          );
          return { ...prev, [drink.id]: [...curArr, ...added] };
        }
        return { ...prev, [drink.id]: curArr.slice(0, next) };
      });
    }
  };

  const buildUnitExtras = (extraQtys: Record<number, number>): CartExtra[] =>
    extrasCatalog
      .filter((ex) => (extraQtys[ex.id] ?? 0) > 0)
      .map((ex) => ({
        menuItemId: ex.id,
        name: ex.name,
        priceEur: ex.priceEur,
        quantity: extraQtys[ex.id],
      }));

  const getUnitPrice = (u: UnitDraft) => {
    const extrasSum = buildUnitExtras(u.extraQuantities).reduce(
      (acc, ex) => acc + ex.priceEur * ex.quantity,
      0
    );
    const fries = item.supportsFries && u.withFries ? friesPriceEur : 0;
    return item.priceEur + fries + extrasSum;
  };

  const chosenDrinks = drinksCatalog
    .filter((d) => (drinkQuantities[d.id] ?? 0) > 0)
    .map((d) => ({ drink: d, qty: drinkQuantities[d.id] }));

  const mainTotal = isMultiUnitCustomizable
    ? units.reduce((acc, u) => acc + getUnitPrice(u), 0)
    : item.priceEur * simpleQuantity;

  const drinksTotal = chosenDrinks.reduce(
    (acc, d) => acc + d.drink.priceEur * d.qty,
    0
  );
  const grandTotal = mainTotal + drinksTotal;

  const toppingsFull = activeUnit.selectedToppings.length >= MAX_FREE_TOPPINGS;
  const showDrinkUpsell =
    (item.supportsToppings || item.category === "nuggets") &&
    drinksCatalog.length > 0;

  const flavorMissing =
    Boolean(item.requiresFlavor) &&
    (availableFlavors.length === 0 || units.some((u) => !u.selectedFlavor));

  const upsellFlavorMissing = chosenDrinks.some(
    (d) =>
      d.drink.requiresFlavor &&
      (availableFlavors.length === 0 ||
        Array.from({ length: d.qty }).some(
          (_, i) => !(drinkFlavors[d.drink.id]?.[i] || availableFlavors[0]?.name)
        ))
  );

  const handleConfirm = () => {
    if (!item.available || !storeOpen || flavorMissing || upsellFlavorMissing) return;
    const now = Date.now();
    const rawBatch: CartItem[] = [];

    if (isMultiUnitCustomizable) {
      units.forEach((u, idx) => {
        const swapped = hasProteinSwap(u.selectedProteins, defaultProteins)
          ? defaultProteins.map((def, sIdx) => u.selectedProteins[sIdx] ?? def)
          : [];
        rawBatch.push({
          uid: `${item.id}-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          menuItemId: item.id,
          slug: item.slug,
          name: item.name,
          category: item.category,
          imageUrl: item.imageUrl,
          unitPriceEur: item.priceEur,
          quantity: 1,
          freeToppings: item.supportsToppings
            ? u.selectedToppings.slice(0, MAX_FREE_TOPPINGS)
            : [],
          removedIngredients: item.supportsToppings ? u.removedIngredients : [],
          selectedProteins: swapped,
          note: isBurgerOrNuggets ? u.note.trim() : "",
          flavor: item.requiresFlavor ? u.selectedFlavor : "",
          withFries: item.supportsFries ? u.withFries : false,
          friesPriceEur: item.supportsFries ? friesPriceEur : 0,
          extras: buildUnitExtras(u.extraQuantities),
        });
      });
    } else {
      rawBatch.push({
        uid: `${item.id}-${now}-${Math.random().toString(36).slice(2, 6)}`,
        menuItemId: item.id,
        slug: item.slug,
        name: item.name,
        category: item.category,
        imageUrl: item.imageUrl,
        unitPriceEur: item.priceEur,
        quantity: simpleQuantity,
        freeToppings: [],
        removedIngredients: [],
        selectedProteins: [],
        note: "",
        flavor: "",
        withFries: false,
        friesPriceEur: 0,
        extras: [],
      });
    }

    for (const d of chosenDrinks) {
      if (d.drink.requiresFlavor) {
        const list = drinkFlavors[d.drink.id] ?? [];
        for (let i = 0; i < d.qty; i += 1) {
          const chosenDrinkFlavor = list[i] || availableFlavors[0]?.name || "";
          rawBatch.push({
            uid: `${d.drink.id}-${now}-${i}-${Math.random().toString(36).slice(2, 6)}`,
            menuItemId: d.drink.id,
            slug: d.drink.slug,
            name: d.drink.name,
            category: d.drink.category,
            imageUrl: d.drink.imageUrl,
            unitPriceEur: d.drink.priceEur,
            quantity: 1,
            freeToppings: [],
            removedIngredients: [],
            selectedProteins: [],
            note: "",
            flavor: chosenDrinkFlavor,
            withFries: false,
            friesPriceEur: 0,
            extras: [],
          });
        }
      } else {
        rawBatch.push({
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
          selectedProteins: [],
          note: "",
          flavor: "",
          withFries: false,
          friesPriceEur: 0,
          extras: [],
        });
      }
    }

    const mergedBatch = mergeCartItems([], rawBatch);
    onAddItems(mergedBatch);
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
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative flex max-h-[92vh] w-full max-w-[980px] flex-col overflow-hidden rounded-t-[10px] bg-white text-[#1F1F1F] shadow-2xl will-change-transform sm:grid sm:h-[min(88vh,740px)] sm:max-h-[88vh] sm:grid-cols-12 sm:grid-rows-[minmax(0,1fr)] sm:rounded-[8px]"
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
          <div className="bg-white p-4 sm:col-span-5 sm:flex sm:h-full sm:items-center sm:justify-center sm:border-r sm:border-[#E3E3E6] sm:p-6">
            <CrispyImage
              src={item.imageUrl}
              alt={item.name}
              width={560}
              eager
              className="mx-auto aspect-square w-full max-w-[240px] rounded-[4px] sm:max-w-[340px]"
            />
          </div>

          {/* Columna derecha: Información + opciones + barra inferior */}
          <div className="flex min-h-0 flex-1 flex-col sm:col-span-7 sm:h-full sm:min-h-0">
            <div ref={scrollRef} className="drawer-scroll-layer flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              {/* Switcher por unidad para 2+ burgers/nuggets */}
              {isBurgerOrNuggets && units.length > 1 && (
                <div className="sticky top-0 z-20 -mx-5 -mt-5 mb-4 border-b border-[#E3E3E6] bg-[#FAFAFA] px-5 py-3 sm:-mx-6 sm:-mt-6 sm:px-6">
                  <div className="mb-2 flex items-center justify-between gap-2 pr-8">
                    <span className="text-xs font-extrabold text-[#1F1F1F]">
                      Personaliza cada una ({units.length})
                    </span>
                    <button
                      type="button"
                      onClick={copyFirstToAll}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] border border-[#D4D4D8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#303030] transition-colors hover:border-[#171717]"
                    >
                      <Copy className="h-3 w-3" />
                      Copiar #1 a todas
                    </button>
                  </div>
                  <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
                    {units.map((u, idx) => {
                      const active = idx === safeActiveIdx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setActiveUnitIdx(idx);
                            setEditingProteinSlot(null);
                          }}
                          className={`shrink-0 cursor-pointer rounded-[4px] border px-3 py-1.5 text-left transition-colors ${
                            active
                              ? "border-[#171717] bg-[#171717] text-white"
                              : "border-[#D4D4D8] bg-white text-[#222222] hover:border-[#171717]/45"
                          }`}
                        >
                          <p
                            className={`text-[11.5px] font-bold ${
                              active ? "text-[#E8A824]" : "text-[#1F1F1F]"
                            }`}
                          >
                            {unitLabel} #{idx + 1}
                          </p>
                          <p
                            className={`text-[10px] ${
                              active ? "text-[#E4E4E7]" : "text-[#6B6B6B]"
                            }`}
                          >
                            {getUnitSummary(u, defaultProteins)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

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

              {/* 0. Selector de sabor para refrescos (1 o varios individuales) */}
              {item.requiresFlavor && (
                <div className="opt-box">
                  <div className="flex items-center justify-between border-b border-[#E3E3E6] bg-[#FAFAFA] px-3.5 py-2.5">
                    <div>
                      <h3 className="text-[13.5px] font-bold text-[#1F1F1F]">
                        Elige el sabor de tu refresco
                      </h3>
                      <p className="text-[11.5px] text-[#6B6B6B]">
                        {units.length > 1
                          ? "Elige el sabor de cada refresco"
                          : "Selecciona 1 sabor disponible"}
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
                  ) : units.length === 1 ? (
                    <div className="grid grid-cols-2 gap-2 p-3">
                      {availableFlavors.map((fl) => {
                        const active = units[0].selectedFlavor === fl.name;
                        return (
                          <button
                            key={fl.id}
                            type="button"
                            onClick={() =>
                              setUnits((prev) =>
                                prev.map((u, idx) =>
                                  idx === 0 ? { ...u, selectedFlavor: fl.name } : u
                                )
                              )
                            }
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
                  ) : (
                    <div className="divide-y divide-[#E3E3E6]">
                      {units.map((u, uIdx) => (
                        <div key={uIdx} className="p-3">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-bold text-[#1F1F1F]">
                              Refresco #{uIdx + 1}
                            </span>
                            <span className="text-[11px] font-semibold text-[#B57A10]">
                              {u.selectedFlavor || "Elige un sabor"}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {availableFlavors.map((fl) => {
                              const active = u.selectedFlavor === fl.name;
                              return (
                                <button
                                  key={fl.id}
                                  type="button"
                                  onClick={() =>
                                    setUnits((prev) =>
                                      prev.map((row, idx) =>
                                        idx === uIdx
                                          ? { ...row, selectedFlavor: fl.name }
                                          : row
                                      )
                                    )
                                  }
                                  className={`cursor-pointer rounded-[4px] border px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                                    active
                                      ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                                      : "border-[#D4D4D8] bg-white text-[#303030] hover:border-[#171717]/45"
                                  }`}
                                >
                                  {fl.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Proteína(s) base de la hamburguesa con opción de cambio */}
              {defaultProteins.length > 0 && (
                <div className="opt-box">
                  <div className="flex items-center justify-between border-b border-[#E3E3E6] bg-[#FAFAFA] px-3.5 py-2.5">
                    <div>
                      <h3 className="text-[13.5px] font-bold text-[#1F1F1F]">
                        {defaultProteins.length === 1
                          ? "Proteína base"
                          : "Proteínas base"}
                        {units.length > 1 ? ` · ${unitLabel} #${safeActiveIdx + 1}` : ""}
                      </h3>
                      <p className="text-[11.5px] text-[#6B6B6B]">
                        {defaultProteins.length === 1
                          ? "Viene incluida · cámbiala sin costo si deseas"
                          : "Vienen incluidas · cambia una o varias si deseas"}
                      </p>
                    </div>
                    <span className="rounded-[4px] bg-[#EAEAEF] px-2 py-0.5 text-[11px] font-bold text-[#303030]">
                      Incluida
                    </span>
                  </div>

                  <div className="divide-y divide-[#E3E3E6]">
                    {defaultProteins.map((defaultProt, slotIdx) => {
                      const currentProt =
                        activeUnit.selectedProteins[slotIdx] ?? defaultProt;
                      const isSwapped =
                        currentProt.toLowerCase() !== defaultProt.toLowerCase();
                      const isEditing = editingProteinSlot === slotIdx;

                      const baseChoices = availableProteins.map((p) => p.name);
                      const hasDefault = baseChoices.some(
                        (n) => n.toLowerCase() === defaultProt.toLowerCase()
                      );
                      const slotChoices = hasDefault
                        ? baseChoices
                        : [defaultProt, ...baseChoices];

                      return (
                        <div key={slotIdx} className="px-3.5 py-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold text-[#6B6B6B]">
                                {defaultProteins.length === 1
                                  ? "Proteína"
                                  : `Proteína ${slotIdx + 1}`}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[13.5px] font-bold text-[#1F1F1F]">
                                  {currentProt}
                                </span>
                                {isSwapped && (
                                  <span className="rounded-[3px] bg-[#E8A824]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#9A6507]">
                                    Cambiada
                                  </span>
                                )}
                              </div>
                            </div>

                            {slotChoices.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingProteinSlot((cur) =>
                                    cur === slotIdx ? null : slotIdx
                                  )
                                }
                                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[4px] border px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                                  isEditing
                                    ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                                    : "border-[#D4D4D8] bg-white text-[#303030] hover:border-[#171717]"
                                }`}
                              >
                                <ArrowLeftRight className="h-3 w-3" />
                                {isEditing ? "Listo" : "Cambiar"}
                              </button>
                            )}
                          </div>

                          {isEditing && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#F0F0F3] pt-2.5">
                              {slotChoices.map((choice) => {
                                const active =
                                  choice.toLowerCase() === currentProt.toLowerCase();
                                return (
                                  <button
                                    key={choice}
                                    type="button"
                                    onClick={() => selectProteinForSlot(slotIdx, choice)}
                                    className={`cursor-pointer rounded-[4px] border px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                                      active
                                        ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                                        : "border-[#D4D4D8] bg-[#FAFAFA] text-[#303030] hover:border-[#171717]/45"
                                    }`}
                                  >
                                    {choice}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 1. Máximo 2 adicionales GRATIS */}
              {item.supportsToppings && freeToppings.length > 0 && (
                <div className="opt-box">
                  <div className="flex items-center justify-between border-b border-[#E3E3E6] bg-[#FAFAFA] px-3.5 py-2.5">
                    <div>
                      <h3 className="text-[13.5px] font-bold text-[#1F1F1F]">
                        Adicionales ¡GRATIS!
                        {units.length > 1 ? ` · ${unitLabel} #${safeActiveIdx + 1}` : ""}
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
                      {activeUnit.selectedToppings.length} / {MAX_FREE_TOPPINGS}
                    </motion.span>
                  </div>

                  <div className="divide-y divide-[#E3E3E6]">
                    {freeToppings.map((top) => {
                      const active = activeUnit.selectedToppings.includes(top.name);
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
                      const checked = activeUnit.removedIngredients.includes(label);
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
                    onClick={() =>
                      updateActiveUnit((u) => ({ ...u, withFries: !u.withFries }))
                    }
                    className="flex w-full cursor-pointer items-center justify-between px-3.5 py-3 text-left transition-colors hover:bg-[#FAFAFA]"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
                          activeUnit.withFries
                            ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                            : "border-[#C4C4CA] bg-white"
                        }`}
                      >
                        {activeUnit.withFries && <Check className="h-3 w-3 stroke-[3]" />}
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
              {isBurgerOrNuggets && extrasCatalog.length > 0 && (
                <div className="opt-box">
                  <div className="flex items-center justify-between border-b border-[#E3E3E6] bg-[#FAFAFA] px-3.5 py-2.5">
                    <h3 className="text-[13.5px] font-bold text-[#1F1F1F]">
                      Extras
                      {units.length > 1 ? ` · ${unitLabel} #${safeActiveIdx + 1}` : ""}
                    </h3>
                    <span className="text-[11px] font-semibold text-[#6B6B6B]">
                      Opcional
                    </span>
                  </div>
                  <div className="divide-y divide-[#E3E3E6]">
                    {extrasCatalog.map((ex) => {
                      const q = activeUnit.extraQuantities[ex.id] ?? 0;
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
                      const chosenList = drinkFlavors[drink.id] ?? [];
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
                            <div className="mt-2.5 space-y-2 border-t border-[#F0F0F3] pt-2">
                              {q === 1 ? (
                                <div>
                                  <p className="mb-1.5 text-[11px] font-semibold text-[#6B6B6B]">
                                    Sabor de {drink.name}:
                                  </p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {availableFlavors.map((fl) => {
                                      const active =
                                        (chosenList[0] || availableFlavors[0]?.name || "") ===
                                        fl.name;
                                      return (
                                        <button
                                          key={fl.id}
                                          type="button"
                                          onClick={() =>
                                            setDrinkFlavors((prev) => ({
                                              ...prev,
                                              [drink.id]: [fl.name],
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
                              ) : (
                                Array.from({ length: q }).map((_, uIdx) => {
                                  const selectedForIdx =
                                    chosenList[uIdx] || availableFlavors[0]?.name || "";
                                  return (
                                    <div key={uIdx}>
                                      <p className="mb-1 text-[11px] font-semibold text-[#6B6B6B]">
                                        Refresco #{uIdx + 1}:
                                      </p>
                                      <div className="flex flex-wrap gap-1.5">
                                        {availableFlavors.map((fl) => {
                                          const active = selectedForIdx === fl.name;
                                          return (
                                            <button
                                              key={fl.id}
                                              type="button"
                                              onClick={() =>
                                                setDrinkFlavors((prev) => {
                                                  const cur = [
                                                    ...(prev[drink.id] ??
                                                      Array.from(
                                                        { length: q },
                                                        () =>
                                                          availableFlavors[0]?.name ?? ""
                                                      )),
                                                  ];
                                                  cur[uIdx] = fl.name;
                                                  return { ...prev, [drink.id]: cur };
                                                })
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
                                  );
                                })
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 6. Campo de nota específico para este plato / unidad */}
              {!item.requiresFlavor && (
                <div>
                  <label
                    htmlFor="product-note"
                    className="mb-1.5 block text-[13px] font-bold text-[#1F1F1F]"
                  >
                    {units.length > 1
                      ? `Nota para ${unitLabel} #${safeActiveIdx + 1} (opcional)`
                      : "Nota para tu pedido (opcional)"}
                  </label>
                  <textarea
                    id="product-note"
                    rows={2}
                    maxLength={160}
                    placeholder="Ej: Bien cocida, salsas aparte, sin sal..."
                    value={activeUnit.note}
                    onChange={(e) =>
                      updateActiveUnit((u) => ({ ...u, note: e.target.value }))
                    }
                    className="w-full rounded-[4px] border border-[#E3E3E6] bg-white px-3 py-2 text-sm text-[#1F1F1F] placeholder-[#9E9EA8] focus:border-[#E8A824] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Barra inferior fija dentro del modal */}
            <div className="border-t border-[#E3E3E6] bg-white px-5 py-3.5 sm:px-6">
              {isMultiUnitCustomizable && units.length === 1 && (
                <p className="mb-2 text-[11.5px] font-medium text-[#6B6B6B]">
                  {item.requiresFlavor
                    ? "¿Pides 2 o más? Súbele la cantidad abajo para elegir el sabor de cada uno."
                    : "¿Pides 2 o más? Súbele la cantidad abajo para personalizar cada una."}
                </p>
              )}
              <div className="flex items-center gap-3">
                <div className="flex h-[46px] items-center rounded-[4px] border border-[#D4D4D8] bg-white">
                  <button
                    type="button"
                    onClick={() => adjustMainQuantity(-1)}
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
                    onClick={() => adjustMainQuantity(1)}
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
