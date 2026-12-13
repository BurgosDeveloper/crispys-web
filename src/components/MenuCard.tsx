import { memo } from "react";
import { Minus, Plus } from "lucide-react";
import type { MenuItem } from "../types";
import { formatEur } from "../utils/format";
import { CrispyImage } from "./CrispyImage";

interface MenuCardProps {
  item: MenuItem;
  qtyInCart: number;
  storeOpen: boolean;
  onSelect: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
  onQuickDecrement: (item: MenuItem) => void;
}

export const MenuCard = memo(function MenuCard({
  item,
  qtyInCart,
  storeOpen,
  onSelect,
  onQuickAdd,
  onQuickDecrement,
}: MenuCardProps) {
  const needsCustomizing =
    item.supportsToppings || item.supportsFries || Boolean(item.requiresFlavor);
  const disabled = !item.available || !storeOpen;

  const handleActionClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    if (needsCustomizing) {
      onSelect(item);
    } else {
      onQuickAdd(item);
    }
  };

  return (
    <article
      onClick={() => onSelect(item)}
      className={`store-card contain-card group flex min-h-[168px] cursor-pointer overflow-hidden ${
        !item.available ? "opacity-60" : ""
      }`}
    >
      {/* Foto 1:1 calibrada a la izquierda (siempre misma escala visual) */}
      <div className="relative flex w-[136px] shrink-0 items-center justify-center bg-white p-1.5 sm:w-[152px] sm:p-2">
        <CrispyImage
          src={item.imageUrl}
          alt={item.name}
          width={360}
          className="aspect-square w-full"
        />
        {!item.available && (
          <span className="absolute top-2 left-2 rounded-[4px] bg-[#171717]/85 px-2 py-0.5 text-[10px] font-semibold text-white">
            Agotado
          </span>
        )}
      </div>

      {/* Contenido limpio a la derecha */}
      <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 text-[15px] font-bold tracking-tight text-[#222222]">
              {item.name}
            </h3>
            {item.badge && (
              <span className="shrink-0 rounded-[3px] border-l-2 border-[#E8A824] bg-[#F7F7F8] px-1.5 py-0.5 text-[10px] font-bold text-[#303030]">
                {item.badge}
              </span>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-[12.5px] leading-[1.45] text-[#6B6B6B]">
            {item.description}
          </p>
        </div>

        <div className="mt-3 flex items-end justify-between gap-2">
          <span className="tabular-nums text-[15.5px] font-extrabold text-[#222222]">
            {formatEur(item.priceEur)}
          </span>

          {/* Botón cuadrado + o stepper inline en productos simples */}
          {!needsCustomizing && qtyInCart > 0 && !disabled ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex h-[33px] items-center rounded-[4px] border border-[#D4D4D8] bg-white"
            >
              <button
                type="button"
                aria-label={`Quitar ${item.name}`}
                onClick={() => onQuickDecrement(item)}
                className="flex h-full w-8 cursor-pointer items-center justify-center text-[#303030] hover:bg-[#F4F4F6]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="tabular-nums px-2 text-xs font-bold text-[#171717]">
                {qtyInCart}
              </span>
              <button
                type="button"
                aria-label={`Sumar ${item.name}`}
                onClick={() => onQuickAdd(item)}
                className="flex h-full w-8 cursor-pointer items-center justify-center text-[#303030] hover:bg-[#F4F4F6]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={handleActionClick}
              aria-label={
                needsCustomizing
                  ? `Personalizar ${item.name}`
                  : `Agregar ${item.name}`
              }
              className="relative flex h-[33px] w-[46px] cursor-pointer items-center justify-center rounded-[4px] border border-[#D4D4D8] bg-white text-[#222222] transition-colors hover:border-[#E8A824] hover:bg-[#E8A824]/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              {qtyInCart > 0 && (
                <span className="tabular-nums absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#171717] px-1 text-[10px] font-bold text-[#E8A824]">
                  {qtyInCart}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
});
