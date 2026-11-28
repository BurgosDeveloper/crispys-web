import type { CategoryKey } from "../types";

export const CATEGORY_OPTIONS: Array<{
  key: CategoryKey;
  label: string;
}> = [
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
    <div className="sticky top-16 z-20 border-b border-[#E3E3E6] bg-white">
      <div className="no-scrollbar mx-auto flex max-w-[1200px] items-center gap-1 overflow-x-auto px-4 sm:px-6">
        {CATEGORY_OPTIONS.map((cat) => {
          const isSelected = active === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => onChange(cat.key)}
              className={`relative shrink-0 cursor-pointer border-b-2 px-3.5 py-3 text-xs font-semibold transition-colors sm:px-4 sm:text-[13px] ${
                isSelected
                  ? "border-[#E8A824] text-[#171717]"
                  : "border-transparent text-[#6B6B6B] hover:text-[#171717]"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
