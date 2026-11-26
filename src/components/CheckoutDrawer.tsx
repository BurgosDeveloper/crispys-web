import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Store,
  Trash2,
  User,
  X,
} from "lucide-react";
import type {
  CartItem,
  DeliveryType,
  MenuItem,
  OrderConfirmation,
} from "../types";
import { formatEur, getCartItemLineTotal, getCartTotals } from "../utils/format";
import { getDeviceType, getSessionId } from "../utils/tracking";
import { CrispyImage } from "./CrispyImage";
import { DeliveryLocationBanner } from "./DeliveryLocationBanner";
import { PickupReadyBanner } from "./PickupReadyBanner";

interface CheckoutDrawerProps {
  open: boolean;
  items: CartItem[];
  quickDrinks: MenuItem[];
  storeOpen: boolean;
  onClose: () => void;
  onUpdateQty: (uid: string, delta: number) => void;
  onRemoveItem: (uid: string) => void;
  onQuickAddDrink: (item: MenuItem) => void;
  onOrderSuccess: () => void;
}

export function CheckoutDrawer({
  open,
  items,
  quickDrinks,
  storeOpen,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onQuickAddDrink,
  onOrderSuccess,
}: CheckoutDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("delivery");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [copied, setCopied] = useState(false);

  const { totalEur } = getCartTotals(items);

  if (!open) return null;

  const cleanNamePreview = customerName.trim();
  const hasValidName = cleanNamePreview.length >= 2;

  const handleClose = () => {
    if (confirmation) {
      setConfirmation(null);
      setCustomerName("");
    }
    setErrorMsg("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanName = customerName.trim();
    if (cleanName.length < 2) {
      setErrorMsg("Escribe tu nombre para saber a quién prepararle el pedido.");
      return;
    }

    if (items.length === 0) {
      setErrorMsg("Agrega al menos un producto primero.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: cleanName,
          deliveryType,
          sessionId: getSessionId(),
          deviceType: getDeviceType(),
          website: honeypot,
          items: items.map((it) => ({
            menuItemId: it.menuItemId,
            quantity: it.quantity,
            freeToppings: it.freeToppings,
            withFries: it.withFries,
            extras: it.extras.map((ex) => ({
              menuItemId: ex.menuItemId,
              quantity: ex.quantity,
            })),
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "No pudimos enviar el pedido. Intenta de nuevo.");
        return;
      }

      setConfirmation(data as OrderConfirmation);
      onOrderSuccess();
      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch {
      setErrorMsg("Sin conexión en este momento. Revisa tu internet e intenta otra vez.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!confirmation) return;
    try {
      await navigator.clipboard.writeText(confirmation.whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignorar
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="checkout-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      >
        <motion.div
          key="checkout-sheet"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 340, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          className="clay-glass-overlay relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-[2rem] sm:rounded-[2rem]"
        >
          {/* Cabecera con mascota animada */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <img
                src="/images/brand/crispys-mascot-sm.png"
                alt="Mascota Crispys"
                className="animate-mascot-float h-11 w-11 shrink-0"
              />
              <div>
                <h2 className="font-display text-xl font-bold text-[#F4F1EA]">
                  {confirmation ? "¡Pedido listo para enviar!" : "Revisa y envía tu pedido"}
                </h2>
                <p className="text-xs text-[#C9C3B8]">
                  {confirmation
                    ? `Código ${confirmation.orderCode}`
                    : "Solo dinos tu nombre y cómo lo recibes"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar"
              className="clay-chip flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#F4F1EA]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Cuerpo */}
          <div className="no-scrollbar overflow-y-auto p-5 sm:p-6">
            {confirmation ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4 text-center"
              >
                <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                  <img
                    src="/images/brand/crispys-mascot.png"
                    alt="Mascota Crispys celebrando"
                    className="animate-mascot-float h-24 w-24"
                  />
                  <span className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#1E9B56] text-white">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#F4F1EA]">
                    ¡Gracias, {customerName.trim()}!
                  </p>
                  <p className="mt-1 text-sm text-[#C9C3B8]">
                    Total del pedido:{" "}
                    <strong className="text-[#E8A824]">
                      {formatEur(confirmation.totalEur)}
                    </strong>
                  </p>
                </div>

                {deliveryType === "delivery" ? (
                  <DeliveryLocationBanner />
                ) : (
                  <PickupReadyBanner />
                )}

                <a
                  href={confirmation.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="clay-btn-whatsapp flex w-full items-center justify-center gap-2 rounded-2xl py-4 font-display text-base font-bold"
                >
                  <MessageCircle className="h-5 w-5" />
                  Abrir WhatsApp y enviar ahora
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="clay-chip flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold text-[#F4F1EA]"
                >
                  <Copy className="h-4 w-4 text-[#E8A824]" />
                  {copied ? "¡Mensaje copiado!" : "Copiar texto del pedido"}
                </button>
              </motion.div>
            ) : (
              <form id="crispys-checkout-form" onSubmit={handleSubmit} className="space-y-5">
                {/* Campo invisible anti-bots */}
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                {/* Lista del pedido */}
                {items.length === 0 ? (
                  <div className="clay-glass-soft rounded-2xl p-6 text-center">
                    <p className="font-display text-base font-bold text-[#F4F1EA]">
                      Aún no agregas nada
                    </p>
                    <p className="mt-1 text-xs text-[#C9C3B8]">
                      Vuelve al menú y toca lo que te provoca.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {items.map((item) => (
                      <div
                        key={item.uid}
                        className="clay-glass-soft flex items-start justify-between gap-3 rounded-2xl p-3"
                      >
                        <div className="flex items-start gap-3">
                          <CrispyImage
                            src={item.imageUrl}
                            alt={item.name}
                            width={140}
                            className="h-14 w-14 shrink-0 rounded-xl"
                          />
                          <div>
                            <p className="font-display text-sm font-bold text-[#F4F1EA]">
                              {item.name}
                            </p>
                            {item.freeToppings.length > 0 && (
                              <p className="mt-0.5 text-[11px] text-[#7AE5A6]">
                                Gratis: {item.freeToppings.join(", ")}
                              </p>
                            )}
                            {item.withFries && (
                              <p className="text-[11px] text-[#F2B93B]">
                                + Servicio de papas (+{formatEur(item.friesPriceEur)})
                              </p>
                            )}
                            {item.extras.map((ex) => (
                              <p key={ex.menuItemId} className="text-[11px] text-[#C9C3B8]">
                                + {ex.quantity}x {ex.name}
                              </p>
                            ))}
                            <p className="mt-1 font-display text-sm font-bold text-[#E8A824]">
                              {formatEur(getCartItemLineTotal(item))}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.uid, -1)}
                            aria-label="Restar"
                            className="clay-chip flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#F4F1EA]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center text-sm font-bold text-[#F4F1EA]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.uid, 1)}
                            aria-label="Sumar"
                            className="clay-chip-active flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.uid)}
                            aria-label="Quitar producto"
                            className="ml-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#C9C3B8] hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Sugerencia rápida de bebidas */}
                {items.length > 0 && quickDrinks.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-semibold text-[#C9C3B8]">
                      ¿Sumas una bebida fría?
                    </p>
                    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                      {quickDrinks.slice(0, 4).map((drink) => (
                        <button
                          key={drink.id}
                          type="button"
                          onClick={() => onQuickAddDrink(drink)}
                          className="clay-chip flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#F4F1EA] hover:bg-white/10"
                        >
                          <Plus className="h-3.5 w-3.5 text-[#E8A824]" />
                          <span>{drink.name}</span>
                          <span className="text-[#E8A824]">{formatEur(drink.priceEur)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Único dato: Tu nombre */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="customer-name"
                      className="block font-display text-sm font-bold text-[#F4F1EA]"
                    >
                      Tu nombre
                    </label>
                    <AnimatePresence>
                      {hasValidName && (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#1E9B56]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#7AE5A6]"
                        >
                          <Check className="h-3 w-3" />
                          ¡Listo, {cleanNamePreview}!
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="clay-glass-soft flex items-center gap-2.5 rounded-2xl px-3.5 py-3 focus-within:border-[#E8A824]/60">
                    <User className="h-5 w-5 shrink-0 text-[#E8A824]" />
                    <input
                      id="customer-name"
                      type="text"
                      required
                      maxLength={60}
                      placeholder="Ej: Carlos"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-transparent text-base text-[#F4F1EA] placeholder-[#C9C3B8]/50 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Tipo de entrega */}
                <div>
                  <p className="mb-2 font-display text-sm font-bold text-[#F4F1EA]">
                    ¿Cómo quieres recibirlo?
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDeliveryType("delivery")}
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl p-3.5 font-display text-sm font-bold transition-all ${
                        deliveryType === "delivery"
                          ? "clay-chip-active"
                          : "clay-chip text-[#F4F1EA]"
                      }`}
                    >
                      <MapPin className="h-4 w-4" />
                      Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryType("pickup")}
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl p-3.5 font-display text-sm font-bold transition-all ${
                        deliveryType === "pickup"
                          ? "clay-chip-active"
                          : "clay-chip text-[#F4F1EA]"
                      }`}
                    >
                      <Store className="h-4 w-4" />
                      Retiro en local
                    </button>
                  </div>
                </div>

                {/* Banner animado Motion Graphics según entrega elegida */}
                <AnimatePresence mode="wait">
                  {deliveryType === "delivery" ? (
                    <DeliveryLocationBanner key="delivery-banner" />
                  ) : (
                    <PickupReadyBanner key="pickup-banner" />
                  )}
                </AnimatePresence>

                {/* Nota tranquila sobre pagos y delivery */}
                <div className="clay-glass-soft rounded-2xl px-4 py-3 text-xs leading-relaxed text-[#C9C3B8]">
                  Los datos para pagar y el costo del delivery te los enviamos directo por
                  WhatsApp apenas recibamos tu pedido.
                </div>

                {errorMsg && (
                  <p className="rounded-2xl bg-red-500/15 px-4 py-2.5 text-xs font-semibold text-red-300">
                    {errorMsg}
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Botón final siempre accesible */}
          {!confirmation && items.length > 0 && (
            <div className="border-t border-white/10 bg-[#141417]/95 p-4 sm:px-6">
              <button
                type="submit"
                form="crispys-checkout-form"
                disabled={submitting || !storeOpen}
                className="clay-btn-whatsapp flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl py-4 font-display text-base font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                <MessageCircle className="h-5 w-5" />
                {submitting
                  ? "Preparando tu WhatsApp..."
                  : `Enviar pedido a WhatsApp · ${formatEur(totalEur)}`}
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
