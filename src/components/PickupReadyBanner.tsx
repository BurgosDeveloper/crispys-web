import { motion } from "framer-motion";
import { CheckCircle2, Clock, Store } from "lucide-react";

export function PickupReadyBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22 }}
      className="relative overflow-hidden rounded-[6px] border border-[#1E9B56]/40 bg-[#F4FBF7] p-3.5 text-[#1F1F1F]"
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
                d={`M${x} 28 C ${x - 3} 21, ${x + 3} 16, ${x} 10`}
                stroke="#E8A824"
                strokeWidth="2.2"
                strokeLinecap="round"
                animate={{ y: [2, -3, 2], opacity: [0.35, 0.95, 0.35] }}
                transition={{ duration: 1.7, delay: idx * 0.3, repeat: Infinity }}
              />
            ))}
            <rect
              x="38"
              y="34"
              width="44"
              height="40"
              rx="4"
              fill="#262629"
              stroke="#E8A824"
              strokeWidth="2"
            />
            <path
              d="M49 34C49 28 71 28 71 34"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <motion.circle
              cx="60"
              cy="54"
              r="9"
              fill="#1E9B56"
              fillOpacity="0.3"
              stroke="#25AF63"
              strokeWidth="1.8"
              animate={{ scale: [0.95, 1.08, 0.95] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              style={{ transformOrigin: "60px 54px" }}
            />
            <path
              d="M56 54L59 57L65 51"
              stroke="#7AE5A6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 rounded-[3px] bg-[#1E9B56]/15 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#157740] uppercase">
            <Store className="h-3 w-3" />
            Pickup · Retiro en local
          </span>
          <p className="mt-1 text-xs font-bold text-[#1F1F1F] sm:text-[13px]">
            Pasa a retirarlo recién hecho
          </p>
          <p className="mt-0.5 text-[11.5px] leading-snug text-[#6B6B6B]">
            Te avisamos por WhatsApp apenas salga de la plancha. Sin costo de entrega.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold text-[#303030]">
            <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#E3E3E6] bg-white px-2 py-0.5">
              <Clock className="h-2.5 w-2.5 text-[#E8A824]" />
              1. Preparamos
            </span>
            <span>→</span>
            <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#1E9B56]/40 bg-white px-2 py-0.5">
              <CheckCircle2 className="h-2.5 w-2.5 text-[#1E9B56]" />
              2. Retiras caliente
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
