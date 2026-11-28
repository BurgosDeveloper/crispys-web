import { motion } from "framer-motion";
import { MapPin, Navigation, Send } from "lucide-react";

export function DeliveryLocationBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22 }}
      className="relative overflow-hidden rounded-[6px] border border-[#E8A824]/60 bg-[#FFFDF7] p-3.5 text-[#1F1F1F]"
    >
      <div className="flex items-start gap-3">
        {/* Escena Motion Graphics SVG limpia */}
        <div className="relative flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-[#E3E3E6] bg-[#171717]">
          <svg
            viewBox="0 0 120 88"
            className="h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M0 22H120 M0 44H120 M0 66H120 M30 0V88 M60 0V88 M90 0V88"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
            <motion.path
              d="M16 66 C 36 66, 42 32, 62 38 C 78 42, 80 24, 92 30"
              stroke="#E8A824"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="5 4"
              initial={{ pathLength: 0, opacity: 0.5 }}
              animate={{ pathLength: [0, 1, 1], opacity: [0.5, 1, 0.7] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            />
            <circle cx="16" cy="66" r="4.5" fill="#FFFFFF" />
            <motion.circle
              cx="92"
              cy="30"
              r="7"
              stroke="#1E9B56"
              strokeWidth="2"
              initial={{ scale: 0.6, opacity: 0.9 }}
              animate={{ scale: 2.1, opacity: 0 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              style={{ transformOrigin: "92px 30px" }}
            />
            <motion.g
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            >
              <path
                d="M92 12C86.5 12 82 16.5 82 22C82 29.2 92 38 92 38C92 38 102 29.2 102 22C102 16.5 97.5 12 92 12Z"
                fill="#E8A824"
              />
              <circle cx="92" cy="21.5" r="3.5" fill="#171717" />
            </motion.g>
          </svg>
        </div>

        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 rounded-[3px] bg-[#E8A824]/20 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#8E5B00] uppercase">
            <Navigation className="h-3 w-3" />
            Importante para Delivery
          </span>
          <p className="mt-1 text-xs font-bold text-[#1F1F1F] sm:text-[13px]">
            Envía tu ubicación apenas abras WhatsApp
          </p>
          <p className="mt-0.5 text-[11.5px] leading-snug text-[#6B6B6B]">
            Al mandar el pedido, toca el clip y mándanos tu ubicación actual para calcular el delivery.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold text-[#303030]">
            <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#E3E3E6] bg-white px-2 py-0.5">
              <Send className="h-2.5 w-2.5 text-[#1E9B56]" />
              1. Envías pedido
            </span>
            <span>→</span>
            <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#E8A824]/50 bg-[#E8A824]/15 px-2 py-0.5">
              <MapPin className="h-2.5 w-2.5 text-[#9A6507]" />
              2. Compartes ubicación
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
