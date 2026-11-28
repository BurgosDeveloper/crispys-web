import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Info, MapPin, ShoppingCart, X } from "lucide-react";
import type { FreeTopping, StoreSettings } from "../types";

interface HeroShowcaseProps {
  settings: StoreSettings;
  freeToppings: FreeTopping[];
  cartCount: number;
  onOpenCart: () => void;
}

export function HeroShowcase({
  settings,
  freeToppings,
  cartCount,
  onOpenCart,
}: HeroShowcaseProps) {
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      {/* Header sticky blanco sobrio estilo Rollo */}
      <header className="sticky top-0 z-30 border-b border-[#E3E3E6] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#171717] p-1">
              <img
                src="/images/brand/crispys-logo.png"
                alt="Crispys"
                className="h-full w-auto object-contain"
              />
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-[17px] font-extrabold tracking-tight text-[#1F1F1F]">
                CRISPYS
              </span>
              <span
                className={`hidden items-center gap-1.5 rounded-[4px] px-2 py-0.5 text-[11px] font-semibold sm:inline-flex ${
                  settings.storeOpen
                    ? "bg-[#1E9B56]/10 text-[#157740]"
                    : "bg-[#E8A824]/15 text-[#9A6507]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    settings.storeOpen ? "bg-[#1E9B56]" : "bg-[#E8A824]"
                  }`}
                />
                {settings.storeOpen ? "Abierto" : "Cerrado"}
              </span>
            </div>
          </a>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Ver pedido"
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-[6px] text-[#2E2E2E] transition-colors hover:bg-[#F2F2F5]"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#171717] px-1 text-[11px] font-bold text-[#E8A824] tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </header>

      {/* Banner Hero sobrio carbón con detalle amarillo */}
      <section className="bg-gradient-to-br from-[#171717] via-[#222224] to-[#2E2E2E] text-white">
        <div className="mx-auto max-w-[1200px] px-4 py-10 text-center sm:px-6 sm:py-12 sm:text-left">
          <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#E8A824]/40 bg-[#E8A824]/12 px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#F2B93B] uppercase">
            <span>2 adicionales gratis en cada hamburguesa</span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            CRISPYS BURGER
          </h1>

          <p className="mt-2 max-w-xl text-sm text-white/80 sm:mx-0 sm:text-base mx-auto">
            {settings.announcementText ||
              "Elige tu burger, personalízala a tu gusto y envía tu pedido directo a WhatsApp."}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/14 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/22"
            >
              <Info className="h-3.5 w-3.5 text-[#E8A824]" />
              Cómo pedir y toppings gratis
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90">
              <MapPin className="h-3.5 w-3.5 text-[#E8A824]" />
              Delivery o retiro en local
            </span>
          </div>

          {!settings.storeOpen && (
            <div className="mt-5 rounded-[4px] border border-[#E8A824]/50 bg-[#E8A824]/15 px-4 py-3 text-xs font-medium text-[#F2B93B] sm:inline-block">
              {settings.closedMessage}
            </div>
          )}
        </div>
      </section>

      {/* Modal sobrio informativo "Cómo pedir" estilo Rollo Caracas */}
      <AnimatePresence>
        {infoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInfoOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-[8px] border border-[#E3E3E6] bg-white p-6 text-[#1F1F1F] shadow-xl"
            >
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                aria-label="Cerrar"
                className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F2F2F5] text-[#303030] hover:bg-[#E5E5EA]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-[8px] bg-[#171717] p-1.5">
                  <img
                    src="/images/brand/crispys-logo.png"
                    alt="Crispys"
                    className="h-full w-auto object-contain"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#1F1F1F]">
                    Cómo hacer tu pedido
                  </h2>
                  <p className="text-xs text-[#6B6B6B]">
                    Rápido, claro y directo a WhatsApp
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="rounded-[4px] border border-[#E3E3E6] p-3">
                  <p className="font-bold text-[#1F1F1F]">1. Toca lo que deseas pedir</p>
                  <p className="mt-0.5 text-xs text-[#6B6B6B]">
                    En cada hamburguesa puedes elegir hasta <strong>2 adicionales gratis</strong>, quitar ingredientes, sumar papas (+€ 2,00), añadir bebidas y dejar tu nota.
                  </p>
                </div>
                <div className="rounded-[4px] border border-[#E3E3E6] p-3">
                  <p className="font-bold text-[#1F1F1F]">2. Escribe solo tu nombre</p>
                  <p className="mt-0.5 text-xs text-[#6B6B6B]">
                    Elige Delivery o Retiro en local. Los datos de pago y costo del delivery te los enviamos por WhatsApp.
                  </p>
                </div>
              </div>

              {freeToppings.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-bold tracking-wide text-[#303030] uppercase">
                    Adicionales gratis (elige hasta 2):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {freeToppings.map((t) => (
                      <span
                        key={t.id}
                        className="rounded-[4px] border border-[#E3E3E6] bg-[#F7F7F8] px-2.5 py-1 text-xs font-medium text-[#303030]"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
