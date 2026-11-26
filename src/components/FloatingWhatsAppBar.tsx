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
        <div className="clay-glass-overlay flex items-center justify-between gap-2.5 rounded-[1.5rem] p-2 sm:gap-3 sm:rounded-[1.75rem] sm:p-3">
          <div className="flex min-w-0 items-center gap-2.5 pl-1 sm:gap-3 sm:pl-2">
            <div className="clay-chip relative hidden h-10 w-10 shrink-0 items-center justify-center rounded-2xl xs:flex sm:flex sm:h-11 sm:w-11">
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
            <div className="min-w-0">
              {count > 0 ? (
                <>
                  <p className="truncate text-[11px] font-medium text-[#C9C3B8] sm:text-xs">
                    {count === 1 ? "1 producto" : `${count} productos`}
                  </p>
                  <p className="truncate font-display text-base leading-tight font-bold text-[#F4F1EA] sm:text-lg">
                    Total: <span className="text-[#E8A824]">{formatEur(totalEur)}</span>
                  </p>
                </>
              ) : (
                <>
                  <p className="truncate font-display text-xs font-bold text-[#F4F1EA] sm:text-base">
                    Tu pedido vacío
                  </p>
                  <p className="truncate text-[11px] text-[#C9C3B8] sm:text-xs">
                    Elige arriba y envía
                  </p>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={!storeOpen}
            onClick={onClick}
            className="clay-btn-whatsapp flex shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl px-3.5 py-3 font-display text-xs font-bold whitespace-nowrap sm:gap-2 sm:px-6 sm:py-3.5 sm:text-base disabled:cursor-not-allowed disabled:opacity-50"
          >
            <MessageCircle className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
            <span>Enviar pedido a WhatsApp</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
