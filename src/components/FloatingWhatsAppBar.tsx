import { motion } from "framer-motion";
import { MessageCircle, ShoppingBag } from "lucide-react";
import { formatEur } from "../utils/format";

interface FloatingWhatsAppBarProps {
  count: number;
  totalEur: number;
  storeOpen: boolean;
  onClick: () => void;
}

export function FloatingWhatsAppBar({
  count,
  totalEur,
  storeOpen,
  onClick,
}: FloatingWhatsAppBarProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:px-6 sm:pb-5">
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25, type: "spring", stiffness: 280, damping: 24 }}
        className="pointer-events-auto mx-auto max-w-3xl"
      >
        <div className="clay-glass-card flex items-center justify-between gap-3 rounded-[1.75rem] p-2.5 sm:p-3">
          <div className="flex items-center gap-3 pl-2">
            <div className="clay-chip relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl">
              <ShoppingBag className="h-5 w-5 text-[#E8A824]" />
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  className="clay-chip-active absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-display text-[11px] font-bold"
                >
                  {count}
                </motion.span>
              )}
            </div>
            <div>
              {count > 0 ? (
                <>
                  <p className="text-xs font-medium text-[#C9C3B8]">
                    {count === 1 ? "1 producto listo" : `${count} productos listos`}
                  </p>
                  <p className="font-display text-lg leading-tight font-bold text-[#F4F1EA]">
                    Total: <span className="text-[#E8A824]">{formatEur(totalEur)}</span>
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-sm font-bold text-[#F4F1EA] sm:text-base">
                    Tu pedido está vacío
                  </p>
                  <p className="text-xs text-[#C9C3B8]">
                    Elige arriba y envía por aquí
                  </p>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={!storeOpen}
            onClick={onClick}
            className="clay-btn-whatsapp flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl px-4 py-3.5 font-display text-sm font-bold sm:px-6 sm:text-base disabled:cursor-not-allowed disabled:opacity-50"
          >
            <MessageCircle className="h-5 w-5" />
            <span>Enviar pedido a WhatsApp</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
