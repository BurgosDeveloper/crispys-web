import { motion } from "framer-motion";
import type { CategoryKey } from "../types";

export const CATEGORY_OPTIONS: Array<{ key: CategoryKey; label: string }> = [
  { key: "all", label: "Todo el menú" },
  { key: "burgers", label: "Clásicas" },
  { key: "specials", label: "Especiales" },
  { key: "nuggets", label: "Nuggets" },
  { key: "extras", label: "Adicionales" },
  { key: "drinks", label: "Bebidas" },
];

interface CategoryTabsProps {
  active: CategoryKey;
  onChange: (cat: CategoryKey) => void;
}

export function CategoryTabs({ active, onChange }: CategoryTabsProps) {
  return (
    <div className="sticky top-2 z-30 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="clay-glass-overlay no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-2xl p-1.5">
        {CATEGORY_OPTIONS.map((cat) => {
          const isSelected = active === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => onChange(cat.key)}
              className={`relative shrink-0 cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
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
              <span className="relative z-10">{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
