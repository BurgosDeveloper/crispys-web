import { memo } from "react";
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

export const MenuCard = memo(function MenuCard({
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
    <article
      className={`clay-glass-card contain-card group relative flex flex-col overflow-hidden rounded-[1.75rem] p-3 transition-transform duration-200 hover:-translate-y-1 ${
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
          className="aspect-[4/3.6] w-full transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Insignias arriba izquierda */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {item.badge && (
            <span className="clay-chip-active inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-display text-[11px] font-bold tracking-wide">
              <Sparkles className="h-3 w-3" />
              {item.badge}
            </span>
          )}
          {!item.available && (
            <span className="rounded-full border border-white/10 bg-[#121213]/92 px-2.5 py-1 text-[11px] font-semibold text-[#F4F1EA]">
              Agotado hoy
            </span>
          )}
        </div>

        {/* Cantidad actual en pedido */}
        {qtyInCart > 0 && (
          <span className="clay-btn-whatsapp absolute top-2.5 right-2.5 flex h-7 min-w-7 items-center justify-center rounded-full px-2 font-display text-xs font-bold">
            {qtyInCart} en tu pedido
          </span>
        )}

        {/* Mascota animada en TODAS las tarjetas (esquina inferior izquierda) */}
        <img
          src="/images/brand/crispys-mascot-sm.png"
          alt=""
          aria-hidden="true"
          style={{ animationDelay: `${(item.id % 5) * -0.75}s` }}
          className="animate-mascot-float pointer-events-none absolute bottom-1.5 left-2 z-10 h-11 w-11"
        />

        {/* Precio en € flotando abajo derecha */}
        <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-2xl border border-white/12 bg-[#121213]/92 px-3 py-1 font-display text-base font-bold text-[#E8A824]">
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
    </article>
  );
});
