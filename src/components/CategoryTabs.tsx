import { AnimatePresence, motion } from "framer-motion";
import {
  Crown,
  CupSoda,
  Drumstick,
  Flame,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import type { CategoryKey } from "../types";

export const CATEGORY_OPTIONS: Array<{
  key: CategoryKey;
  label: string;
  hint: string;
  icon: typeof Sparkles;
}> = [
  {
    key: "all",
    label: "Todo el menú",
    hint: "Toca cualquier plato para verlo y agregarlo en segundos",
    icon: Sparkles,
  },
  {
    key: "burgers",
    label: "Clásicas",
    hint: "Incluyen hasta 3 toppings gratis y opción de papas +2€",
    icon: Flame,
  },
  {
    key: "specials",
    label: "Especiales",
    hint: "Dobles y triples cargadas + hasta 3 toppings gratis",
    icon: Crown,
  },
  {
    key: "nuggets",
    label: "Nuggets",
    hint: "6 nuggets dorados que ya vienen con sus papas fritas",
    icon: Drumstick,
  },
  {
    key: "extras",
    label: "Adicionales",
    hint: "Suma más tocineta, cheddar, proteína o ración de papas",
    icon: PlusCircle,
  },
  {
    key: "drinks",
    label: "Bebidas",
    hint: "Refrescos, Nestea, cerveza, agua y granizados bien fríos",
    icon: CupSoda,
  },
];

interface CategoryTabsProps {
  active: CategoryKey;
  onChange: (cat: CategoryKey) => void;
}

export function CategoryTabs({ active, onChange }: CategoryTabsProps) {
  const current =
    CATEGORY_OPTIONS.find((c) => c.key === active) ?? CATEGORY_OPTIONS[0];

  return (
    <div className="sticky top-2 z-30 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="clay-glass-overlay no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-2xl p-1.5">
        {CATEGORY_OPTIONS.map((cat) => {
          const isSelected = active === cat.key;
          const Icon = cat.icon;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => onChange(cat.key)}
              className={`relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                isSelected ? "text-[#141311]" : "text-[#C9C3B8] hover:text-[#F4F1EA]"
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="category-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="clay-chip-active absolute inset-0 rounded-xl"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
              <span className="relative z-10">{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Micro-guía animada según la categoría elegida */}
      <div className="mt-2 flex justify-center sm:justify-start">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.key}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2 }}
            className="clay-glass-soft inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-medium text-[#C9C3B8]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#E8A824]" />
            <span>{current.hint}</span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
