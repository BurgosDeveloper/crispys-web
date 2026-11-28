import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Receipt } from "lucide-react";
import type { PaymentMethod } from "../types";
import { formatBs, formatCop, formatEur } from "../utils/format";
import { getPaymentMethodInfo } from "../utils/payments";

interface PaymentDetailsCardProps {
  method: PaymentMethod;
  totalEur: number;
  totalBs: number;
  totalCop: number;
}

export function PaymentDetailsCard({
  method,
  totalEur,
  totalBs,
  totalCop,
}: PaymentDetailsCardProps) {
  const [copied, setCopied] = useState(false);
  const info = getPaymentMethodInfo(method);

  const handleCopy = async () => {
    if (!info.copyText) return;
    try {
      await navigator.clipboard.writeText(info.copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignorar
    }
  };

  const highlightAmount =
    info.focusCurrency === "bs"
      ? formatBs(totalBs)
      : info.focusCurrency === "cop"
      ? formatCop(totalCop)
      : formatEur(totalEur);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={info.key}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden rounded-[6px] border border-[#E3E3E6] border-l-4 border-l-[#E8A824] bg-white p-3.5 shadow-[0_2px_8px_rgba(10,11,13,0.05)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {/* Motion Graphics SVG sobrio según método */}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-[#171717]">
              <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none" aria-hidden="true">
                {info.isDigital ? (
                  <>
                    <motion.circle
                      cx="18"
                      cy="18"
                      r="11"
                      stroke="#E8A824"
                      strokeWidth="1.6"
                      initial={{ scale: 0.75, opacity: 0.8 }}
                      animate={{ scale: 1.2, opacity: 0 }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                      style={{ transformOrigin: "18px 18px" }}
                    />
                    <rect
                      x="8"
                      y="11"
                      width="20"
                      height="14"
                      rx="2"
                      stroke="#E8A824"
                      strokeWidth="1.8"
                    />
                    <path d="M8 16H28" stroke="#FFFFFF" strokeWidth="1.8" />
                    <circle cx="23" cy="21" r="1.8" fill="#E8A824" />
                  </>
                ) : (
                  <>
                    <motion.rect
                      x="7"
                      y="11"
                      width="22"
                      height="14"
                      rx="2"
                      stroke="#E8A824"
                      strokeWidth="1.8"
                      animate={{ y: [0, -1.5, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity }}
                    />
                    <circle cx="18" cy="18" r="3" fill="#E8A824" />
                  </>
                )}
              </svg>
            </div>

            <div>
              <p className="text-sm font-extrabold text-[#1F1F1F]">
                Datos para {info.label}
              </p>
              <p className="text-[11px] text-[#6B6B6B]">{info.subtitle}</p>
            </div>
          </div>

          {info.isDigital && (
            <button
              type="button"
              onClick={handleCopy}
              className="flex shrink-0 cursor-pointer items-center gap-1 rounded-[4px] border border-[#D4D4D8] bg-[#FAFAFA] px-2.5 py-1.5 text-[11px] font-bold text-[#1F1F1F] transition-colors hover:border-[#E8A824]"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[#1E9B56]" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 text-[#B57A10]" />
                  Copiar
                </>
              )}
            </button>
          )}
        </div>

        {/* Campos exactos */}
        <div className="mt-3 divide-y divide-[#EFEFF2] rounded-[4px] border border-[#EFEFF2] bg-[#FAFAFA]">
          {info.fields.map((f) => (
            <div
              key={f.label}
              className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
            >
              <span className="font-medium text-[#6B6B6B]">{f.label}</span>
              <span className="select-all text-right font-bold text-[#171717] break-all">
                {f.value}
              </span>
            </div>
          ))}
        </div>

        {/* Monto destacado en la moneda del método + aviso de comprobante */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-[4px] bg-[#171717] px-3 py-2 text-xs text-white">
          <span className="text-white/75">Monto a cancelar:</span>
          <span className="tabular-nums font-extrabold text-[#E8A824]">
            {highlightAmount}
          </span>
        </div>

        {info.isDigital && (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-[#157740]">
            <Receipt className="h-3.5 w-3.5 shrink-0" />
            Por favor enviar el comprobante al 04247233577 por WhatsApp.
          </p>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
