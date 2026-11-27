import { motion } from "framer-motion";

export function OrderGuideMotion() {
  return (
    <div className="clay-glass-soft relative overflow-visible rounded-[1.85rem] p-4 sm:p-5">
      {/* Encabezado con mascota completa y flotando libremente */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="clay-chip-active inline-block rounded-full px-3 py-0.5 font-display text-[11px] font-bold">
            GUÍA RÁPIDA
          </span>
          <h2 className="mt-1.5 font-display text-xl font-bold text-[#F4F1EA]">
            Así de fácil pides
          </h2>
          <p className="text-xs text-[#C9C3B8]">En menos de 1 minuto</p>
        </div>

        <img
          src="/images/brand/crispys-mascot.png"
          alt="Mascota Crispys"
          className="animate-mascot-float h-20 w-20 shrink-0 sm:h-24 sm:w-24"
        />
      </div>

      <div className="mt-4 space-y-2.5">
        {/* Paso 1: Toca tu burger */}
        <div className="clay-glass-card flex items-center gap-3 rounded-2xl p-2.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#121215] border border-white/10">
            <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none" aria-hidden="true">
              <rect x="8" y="14" width="32" height="20" rx="5" fill="#2A2A32" stroke="#E8A824" strokeWidth="2" />
              <path d="M16 24H32" stroke="#F4F1EA" strokeWidth="2.5" strokeLinecap="round" />
              <motion.circle
                cx="32"
                cy="27"
                r="5"
                stroke="#E8A824"
                strokeWidth="2"
                initial={{ scale: 0.6, opacity: 0.9 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                style={{ transformOrigin: "32px 27px" }}
              />
              <circle cx="32" cy="27" r="3" fill="#E8A824" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-[#F4F1EA]">
              1. Toca lo que te provoca
            </p>
            <p className="text-xs text-[#C9C3B8]">
              Elige burgers, nuggets o bebidas frías
            </p>
          </div>
        </div>

        {/* Paso 2: Hasta 3 toppings gratis + papas */}
        <div className="clay-glass-card flex items-center gap-3 rounded-2xl p-2.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#121215] border border-white/10">
            <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none" aria-hidden="true">
              {[12, 24, 36].map((cx, i) => (
                <motion.circle
                  key={cx}
                  cx={cx}
                  cy="20"
                  r="4.5"
                  fill="#E8A824"
                  animate={{ scale: [0.85, 1.2, 0.85], opacity: [0.45, 1, 0.45] }}
                  transition={{ duration: 1.8, delay: i * 0.35, repeat: Infinity }}
                  style={{ transformOrigin: `${cx}px 20px` }}
                />
              ))}
              <rect x="11" y="29" width="26" height="8" rx="4" fill="#1E9B56" fillOpacity="0.28" stroke="#25AF63" strokeWidth="1.5" />
              <text x="24" y="35" textAnchor="middle" fill="#7AE5A6" fontSize="6.5" fontWeight="bold">
                3 GRATIS
              </text>
            </svg>
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-[#F4F1EA]">
              2. Elige hasta 3 toppings gratis
            </p>
            <p className="text-xs text-[#C9C3B8]">
              Y suma papas fritas por +2€ si quieres
            </p>
          </div>
        </div>

        {/* Paso 3: Solo tu nombre y WhatsApp */}
        <div className="clay-glass-card flex items-center gap-3 rounded-2xl p-2.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#121215] border border-white/10">
            <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none" aria-hidden="true">
              <motion.path
                d="M11 23C11 16.4 16.8 11 24 11C31.2 11 37 16.4 37 23C37 29.6 31.2 35 24 35C21.5 35 19.2 34.3 17.2 33.2L11 36L13.2 30.2C11.8 28.1 11 25.7 11 23Z"
                fill="#1E9B56"
                fillOpacity="0.24"
                stroke="#25AF63"
                strokeWidth="2"
                animate={{ scale: [1, 1.07, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "24px 23px" }}
              />
              <motion.path
                d="M19 23L22.5 26.5L30 19"
                stroke="#7AE5A6"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0.2 }}
                animate={{ pathLength: [0.2, 1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-[#F4F1EA]">
              3. Pon tu nombre y envía abajo
            </p>
            <p className="text-xs text-[#C9C3B8]">
              Llega directo a nuestro WhatsApp
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
