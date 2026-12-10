import { motion } from "framer-motion";
import { Sparkles, UtensilsCrossed } from "lucide-react";

export function DineInBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22 }}
      className="relative overflow-hidden rounded-[6px] border border-[#E8A824]/45 bg-[#FFFDF7] p-3.5 text-[#1F1F1F]"
    >
      <div className="flex items-start gap-3">
        <div className="relative flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-[#E3E3E6] bg-[#171717]">
          <svg
            viewBox="0 0 120 88"
            className="h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            {[46, 60, 74].map((x, idx) => (
              <motion.path
                key={x}
                d={`M${x} 30 C ${x - 3} 23, ${x + 3} 18, ${x} 12`}
                stroke="#E8A824"
                strokeWidth="2.2"
                strokeLinecap="round"
                animate={{ y: [2, -3, 2], opacity: [0.35, 0.95, 0.35] }}
                transition={{ duration: 1.7, delay: idx * 0.3, repeat: Infinity }}
              />
            ))}
            <motion.ellipse
              cx="60"
              cy="60"
              rx="30"
              ry="10"
              fill="#262629"
              stroke="#E8A824"
              strokeWidth="2"
              animate={{ scale: [0.98, 1.03, 0.98] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ transformOrigin: "60px 60px" }}
            />
            <path
              d="M42 54C42 43 78 43 78 54"
              fill="#E8A824"
              fillOpacity="0.24"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="60" cy="40" r="3" fill="#E8A824" />
          </svg>
        </div>

        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 rounded-[3px] bg-[#E8A824]/20 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#9A6507] uppercase">
            <UtensilsCrossed className="h-3 w-3" />
            Para comer en el lugar
          </span>
          <p className="mt-1 text-xs font-bold text-[#1F1F1F] sm:text-[13px]">
            Disfrútalo recién salido de la plancha
          </p>
          <p className="mt-0.5 text-[11.5px] leading-snug text-[#6B6B6B]">
            Al enviar tu pedido por WhatsApp, te avisamos apenas esté listo en el local.
          </p>
          <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A6507]">
            <Sparkles className="h-3 w-3" />
            Servido caliente al momento
          </p>
        </div>
      </div>
    </motion.div>
  );
}
