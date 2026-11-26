import { motion } from "framer-motion";
import { CheckCircle2, Clock, Store } from "lucide-react";

export function PickupReadyBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="relative overflow-hidden rounded-3xl border border-[#1E9B56]/45 bg-gradient-to-br from-[#16211b] via-[#181a1c] to-[#141917] p-4"
    >
      <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Escena Motion Graphics SVG: bolsa caliente + vapor + check */}
        <div className="relative flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#121215]/90 sm:w-32">
          <svg
            viewBox="0 0 140 96"
            className="h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            {/* Líneas de vapor caliente animadas */}
            {[56, 70, 84].map((x, idx) => (
              <motion.path
                key={x}
                d={`M${x} 32 C ${x - 4} 24, ${x + 4} 18, ${x} 11`}
                stroke="#E8A824"
                strokeWidth="2.5"
                strokeLinecap="round"
                animate={{ y: [3, -4, 3], opacity: [0.3, 0.95, 0.3] }}
                transition={{
                  duration: 1.8,
                  delay: idx * 0.3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))}

            {/* Bolsa Crispys */}
            <rect
              x="46"
              y="38"
              width="48"
              height="44"
              rx="8"
              fill="#26262E"
              stroke="#E8A824"
              strokeWidth="2.5"
            />
            <path
              d="M58 38C58 31 82 31 82 38"
              stroke="#F4F1EA"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <motion.circle
              cx="70"
              cy="60"
              r="11"
              fill="#1E9B56"
              fillOpacity="0.25"
              stroke="#25AF63"
              strokeWidth="2"
              animate={{ scale: [0.95, 1.08, 0.95] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              style={{ transformOrigin: "70px 60px" }}
            />
            <path
              d="M65 60L68.5 63.5L75.5 56.5"
              stroke="#7AE5A6"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="flex-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#1E9B56]/25 px-2.5 py-0.5 font-display text-[11px] font-bold text-[#7AE5A6]">
            <Store className="h-3 w-3" />
            RETIRO EN EL LOCAL
          </span>
          <p className="mt-1.5 font-display text-sm font-bold text-[#F4F1EA] sm:text-base">
            Pasa a retirarlo recién hecho
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#C9C3B8]">
            Te avisamos por WhatsApp apenas salga de la plancha para que no hagas fila.
            Sin costo de delivery.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[#F4F1EA]">
              <Clock className="h-3 w-3 text-[#E8A824]" />
              1. Lo preparamos
            </span>
            <span className="text-[#25AF63]">➔</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1E9B56]/25 px-2.5 py-1 text-[#7AE5A6]">
              <CheckCircle2 className="h-3 w-3" />
              2. Retiras caliente
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
