import { motion } from "framer-motion";
import { MapPin, Navigation, Send } from "lucide-react";

export function DeliveryLocationBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="relative overflow-hidden rounded-3xl border border-[#E8A824]/45 bg-gradient-to-br from-[#231f16] via-[#1a191c] to-[#151c19] p-4 shadow-[0_14px_30px_-10px_rgba(232,168,36,0.35)]"
    >
      {/* Brillo animado sutil de fondo */}
      <motion.div
        animate={{ x: ["-30%", "120%"] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#E8A824]/10 to-transparent"
      />

      <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Escena Motion Graphics SVG: ruta de mapa + pin GPS + ondas */}
        <div className="relative flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#121215]/90 sm:w-32">
          <svg
            viewBox="0 0 140 96"
            className="h-full w-full"
            fill="none"
            aria-hidden="true"
          >
            {/* Cuadrícula de calles */}
            <path
              d="M0 24H140 M0 48H140 M0 72H140 M35 0V96 M70 0V96 M105 0V96"
              stroke="rgba(244,241,234,0.07)"
              strokeWidth="1"
            />
            {/* Ruta animada */}
            <motion.path
              d="M18 72 C 42 72, 46 34, 70 40 C 90 45, 92 26, 108 32"
              stroke="#E8A824"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="6 4"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: [0, 1, 1], opacity: [0.4, 1, 0.7] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            />
            {/* Punto inicio (local) */}
            <circle cx="18" cy="72" r="5" fill="#F4F1EA" />
            <circle cx="18" cy="72" r="2.5" fill="#121213" />

            {/* Ondas de radar en el destino */}
            <motion.circle
              cx="108"
              cy="32"
              r="8"
              stroke="#1E9B56"
              strokeWidth="2"
              initial={{ scale: 0.6, opacity: 0.9 }}
              animate={{ scale: 2.3, opacity: 0 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              style={{ transformOrigin: "108px 32px" }}
            />
            <motion.circle
              cx="108"
              cy="32"
              r="8"
              stroke="#E8A824"
              strokeWidth="1.5"
              initial={{ scale: 0.6, opacity: 0.8 }}
              animate={{ scale: 2.3, opacity: 0 }}
              transition={{ duration: 1.8, delay: 0.6, repeat: Infinity, ease: "easeOut" }}
              style={{ transformOrigin: "108px 32px" }}
            />

            {/* Pin GPS animado */}
            <motion.g
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            >
              <path
                d="M108 12C101.4 12 96 17.4 96 24C96 32.6 108 43 108 43C108 43 120 32.6 120 24C120 17.4 114.6 12 108 12Z"
                fill="#E8A824"
                stroke="#121213"
                strokeWidth="2"
              />
              <circle cx="108" cy="23.5" r="4" fill="#121213" />
            </motion.g>
          </svg>
        </div>

        {/* Mensaje humano claro */}
        <div className="flex-1">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8A824]/20 px-2.5 py-0.5 font-display text-[11px] font-bold text-[#F2B93B]">
              <Navigation className="h-3 w-3" />
              IMPORTANTE PARA DELIVERY
            </span>
          </div>
          <p className="mt-1.5 font-display text-sm font-bold text-[#F4F1EA] sm:text-base">
            Envía tu ubicación apenas abras WhatsApp
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#C9C3B8]">
            Al mandar el mensaje de tu pedido, toca el ícono de{" "}
            <strong className="text-[#F4F1EA]">ubicación</strong> en el mismo chat de
            WhatsApp para calcular el delivery y llevártelo directo.
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[#F4F1EA]">
              <Send className="h-3 w-3 text-[#25AF63]" />
              1. Envías el pedido
            </span>
            <span className="text-[#E8A824]">➔</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8A824]/20 px-2.5 py-1 text-[#F2B93B]">
              <MapPin className="h-3 w-3" />
              2. Compartes tu ubicación
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
