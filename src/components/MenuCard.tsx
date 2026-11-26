import { motion } from "framer-motion";
import { Plus, SlidersHorizontal, Sparkles } from "lucide-react";
import type { MenuItem } from "../types";
import { formatEur } from "../utils/format";
import { CrispyImage } from "./CrispyImage";

interface MenuCardProps {
  item: MenuItem;
  qtyInCart: number;
  storeOpen: boolean;
  onSelect: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

export function MenuCard({
  item,
  qtyInCart,
  storeOpen,
  onSelect,
  onQuickAdd,
}: MenuCardProps) {
  const needsCustomizing = item.supportsToppings || item.supportsFries;
  const disabled = !item.available || !storeOpen;

  const handleMainAction = () => {
    if (disabled) return;
    if (needsCustomizing) {
      onSelect(item);
    } else {
      onQuickAdd(item);
    }
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={disabled ? undefined : { y: -4 }}
      transition={{ duration: 0.28 }}
      className={`clay-glass-card group relative flex flex-col overflow-hidden rounded-[1.75rem] p-3 transition-opacity ${
        !item.available ? "opacity-60" : ""
      }`}
    >
      {/* Imagen real */}
      <button
        type="button"
        onClick={() => onSelect(item)}
        className="relative block w-full cursor-pointer overflow-hidden rounded-[1.35rem] text-left"
      >
        <CrispyImage
          src={item.imageUrl}
          alt={item.name}
          width={560}
          className="aspect-[4/3.6] w-full transition-transform duration-500 group-hover:scale-[1.04]"
        />

        {/* Insignias */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {item.badge && (
            <span className="clay-chip-active inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-display text-[11px] font-bold tracking-wide">
              <Sparkles className="h-3 w-3" />
              {item.badge}
            </span>
          )}
          {!item.available && (
            <span className="rounded-full bg-[#121213]/85 px-2.5 py-1 text-[11px] font-semibold text-[#F4F1EA] backdrop-blur-md">
              Agotado hoy
            </span>
          )}
        </div>

        {/* Cantidad actual en pedido */}
        {qtyInCart > 0 && (
          <motion.span
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            className="clay-btn-whatsapp absolute top-2.5 right-2.5 flex h-7 min-w-7 items-center justify-center rounded-full px-2 font-display text-xs font-bold"
          >
            {qtyInCart} en tu pedido
          </motion.span>
        )}

        {/* Precio en € flotando abajo */}
        <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-2xl bg-[#121213]/85 px-3 py-1 font-display text-base font-bold text-[#E8A824] backdrop-blur-md border border-white/10">
          {formatEur(item.priceEur)}
        </div>
      </button>

      {/* Textos claros */}
      <div className="flex flex-1 flex-col justify-between px-1.5 pt-3 pb-1">
        <div>
          <h3 className="font-display text-lg font-bold tracking-tight text-[#F4F1EA]">
            {item.name}
          </h3>
          <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#C9C3B8] sm:text-[13px]">
            {item.description}
          </p>
        </div>

        <div className="mt-4">
          <button
            type="button"
            disabled={disabled}
            onClick={handleMainAction}
            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl py-2.5 font-display text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              needsCustomizing ? "clay-btn-gold" : "clay-chip text-[#F4F1EA] hover:bg-white/12"
            }`}
          >
            {!item.available ? (
              "Agotado por ahora"
            ) : !storeOpen ? (
              "Tienda cerrada"
            ) : needsCustomizing ? (
              <>
                <SlidersHorizontal className="h-4 w-4" />
                Elegir y personalizar
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 text-[#E8A824]" />
                Agregar ({formatEur(item.priceEur)})
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
