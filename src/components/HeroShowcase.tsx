import { motion } from "framer-motion";
import { Flame, Gift, MapPin, Sparkles } from "lucide-react";
import type { FreeTopping, StoreSettings } from "../types";
import { CrispyImage } from "./CrispyImage";

interface HeroShowcaseProps {
  settings: StoreSettings;
  freeToppings: FreeTopping[];
  onExploreMenu: () => void;
}

export function HeroShowcase({
  settings,
  freeToppings,
  onExploreMenu,
}: HeroShowcaseProps) {
  return (
    <section className="relative overflow-hidden px-4 pt-4 pb-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Barra superior simple con logo y estado de tienda */}
        <motion.header
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="clay-glass-soft mb-6 flex items-center justify-between gap-3 rounded-3xl px-4 py-3 sm:px-6"
        >
          <a href="/" className="flex items-center gap-3">
            <img
              src="/images/brand/crispys-logo.png"
              alt="Crispys"
              className="h-10 w-auto sm:h-12"
            />
          </a>

          <div className="flex items-center gap-2.5">
            <div
              className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold sm:text-sm ${
                settings.storeOpen
                  ? "bg-[#1E9B56]/18 text-[#7AE5A6] border border-[#1E9B56]/35"
                  : "bg-[#E8A824]/15 text-[#F2B93B] border border-[#E8A824]/30"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  settings.storeOpen
                    ? "animate-pulse bg-[#25AF63]"
                    : "bg-[#E8A824]"
                }`}
              />
              {settings.storeOpen ? "Abierto ahora" : "Cerrado por ahora"}
            </div>
          </div>
        </motion.header>

        {/* Aviso si la tienda está cerrada */}
        {!settings.storeOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="clay-glass-card mb-6 rounded-3xl border-[#E8A824]/40 p-5 text-center"
          >
            <p className="font-display text-lg font-semibold text-[#F2B93B]">
              Estamos descansando un momento
            </p>
            <p className="mt-1 text-sm text-[#C9C3B8]">{settings.closedMessage}</p>
          </motion.div>
        )}

        {/* Hero principal Glass + Clay */}
        <div className="clay-glass-card relative overflow-hidden rounded-[2rem] p-5 sm:p-8 lg:p-10">
          {/* Halo ambiental suave */}
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#E8A824]/14 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#1E9B56]/10 blur-3xl" />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
            {/* Columna izquierda: copy directo */}
            <div className="lg:col-span-7">
              {settings.announcementText && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="clay-chip mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#F2B93B]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{settings.announcementText}</span>
                </motion.div>
              )}

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16, duration: 0.45 }}
                className="font-display text-3xl leading-[1.08] font-bold tracking-tight text-[#F4F1EA] sm:text-5xl lg:text-[3.4rem]"
              >
                Tu burger favorita,{" "}
                <span className="text-[#E8A824]">lista en 3 toques</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.22, duration: 0.45 }}
                className="mt-3 max-w-xl text-base leading-relaxed text-[#C9C3B8] sm:text-lg"
              >
                Elige lo que te provoca, suma tus toppings{" "}
                <strong className="font-semibold text-[#F4F1EA]">gratis</strong> y manda
                tu pedido directo a nuestro WhatsApp. Sin registros ni enredos.
              </motion.p>

              {/* 3 pasos súper claros */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28 }}
                className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3"
              >
                {[
                  { num: "1", text: "Elige tu burger" },
                  { num: "2", text: "Ponle toppings gratis" },
                  { num: "3", text: "Envía a WhatsApp" },
                ].map((step) => (
                  <div
                    key={step.num}
                    className="clay-glass-soft flex flex-col items-start rounded-2xl p-3 sm:flex-row sm:items-center sm:gap-2.5"
                  >
                    <span className="clay-chip-active flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold">
                      {step.num}
                    </span>
                    <span className="mt-1.5 text-xs leading-tight font-medium text-[#F4F1EA] sm:mt-0 sm:text-sm">
                      {step.text}
                    </span>
                  </div>
                ))}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.34 }}
                className="mt-6 flex flex-wrap items-center gap-3"
              >
                <button
                  type="button"
                  onClick={onExploreMenu}
                  className="clay-btn-gold inline-flex cursor-pointer items-center gap-2 rounded-2xl px-6 py-3.5 font-display text-base font-semibold"
                >
                  <Flame className="h-5 w-5" />
                  Ver el menú ahora
                </button>
                <div className="clay-chip inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-medium text-[#C9C3B8] sm:text-sm">
                  <MapPin className="h-4 w-4 text-[#E8A824]" />
                  <span>Delivery o retiro en local</span>
                </div>
              </motion.div>
            </div>

            {/* Columna derecha: composición visual con fotos reales + mascota */}
            <div className="relative lg:col-span-5">
              <div className="relative mx-auto max-w-[340px] sm:max-w-[380px]">
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="clay-cream-card relative overflow-hidden rounded-[2rem] p-2.5"
                >
                  <CrispyImage
                    src="/images/menu/DSC_0975.jpg"
                    alt="Hamburguesa Crispys recién hecha con papas fritas"
                    width={760}
                    eager
                    className="aspect-[4/4.2] rounded-[1.5rem]"
                  />
                  <div className="mt-2.5 flex items-center justify-between px-2 pb-1">
                    <div>
                      <p className="font-display text-base font-bold text-[#161618]">
                        Crispys + Papas
                      </p>
                      <p className="text-xs text-[#545049]">
                        Pollo crujiente, queso, tocineta y huevo
                      </p>
                    </div>
                    <span className="rounded-xl bg-[#161618] px-3 py-1 font-display text-sm font-bold text-[#E8A824]">
                      7€
                    </span>
                  </div>
                </motion.div>

                {/* Mascota flotante animada */}
                <motion.img
                  src="/images/brand/crispys-mascot.png"
                  alt="Mascota Crispys"
                  animate={{ y: [0, -9, 0], rotate: [-2, 2, -2] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute -right-4 -bottom-6 z-20 h-28 w-28 drop-shadow-[0_14px_24px_rgba(0,0,0,0.6)] sm:-right-7 sm:h-32 sm:w-32"
                />

                {/* Tarjeta flotante de servicio de papas */}
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.42 }}
                  className="clay-glass-card absolute -top-3 -left-3 z-20 rounded-2xl px-3.5 py-2 sm:-left-6"
                >
                  <p className="font-display text-xs font-bold text-[#E8A824]">
                    +2€ Papas fritas
                  </p>
                  <p className="text-[11px] text-[#C9C3B8]">
                    Súmalas a cualquier burger
                  </p>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Tira de Toppings GRATIS */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38 }}
            className="clay-glass-soft relative z-10 mt-8 rounded-2xl p-3.5 sm:p-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <span className="clay-chip-active inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-bold">
                  <Gift className="h-3.5 w-3.5" />
                  ¡GRATIS!
                </span>
                <span className="text-xs font-medium text-[#C9C3B8] sm:text-sm">
                  Elige sin costo extra en tu hamburguesa:
                </span>
              </div>

              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
                {freeToppings.map((top) => (
                  <div
                    key={top.id}
                    className="clay-chip flex shrink-0 items-center gap-2 rounded-full py-1 pr-3 pl-1"
                  >
                    <CrispyImage
                      src={top.image}
                      alt={top.name}
                      width={96}
                      className="h-6 w-6 rounded-full"
                    />
                    <span className="text-xs font-medium text-[#F4F1EA]">
                      {top.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
