import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Store,
  User,
  UtensilsCrossed,
  X,
} from "lucide-react";
import type {
  CartItem,
  DeliveryType,
  MenuItem,
  OrderConfirmation,
  PaymentMethod,
} from "../types";
import {
  formatBs,
  formatCop,
  formatEur,
  getCartItemLineTotal,
  getCartMultiTotals,
  toBs,
  toCop,
} from "../utils/format";
import { PAYMENT_METHODS, getPaymentMethodInfo } from "../utils/payments";
import { getDeviceType, getSessionId } from "../utils/tracking";
import { CrispyImage } from "./CrispyImage";
import { DeliveryLocationBanner } from "./DeliveryLocationBanner";
import { DineInBanner } from "./DineInBanner";
import { PaymentDetailsCard } from "./PaymentDetailsCard";
import { PickupReadyBanner } from "./PickupReadyBanner";

interface CheckoutDrawerProps {
  open: boolean;
  items: CartItem[];
  quickDrinks: MenuItem[];
  storeOpen: boolean;
  rateBsEur: number;
  rateCopEur: number;
  onClose: () => void;
  onUpdateQty: (uid: string, delta: number) => void;
  onRemoveItem: (uid: string) => void;
  onClearCart: () => void;
  onQuickAddDrink: (item: MenuItem) => void;
  onOrderSuccess: () => void;
}

export function CheckoutDrawer({
  open,
  items,
  quickDrinks,
  storeOpen,
  rateBsEur,
  rateCopEur,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onQuickAddDrink,
  onOrderSuccess,
}: CheckoutDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("delivery");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pago_movil");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [copied, setCopied] = useState(false);

  const { count, totalEur, totalBs, totalCop } = useMemo(
    () => getCartMultiTotals(items, rateBsEur, rateCopEur),
    [items, rateBsEur, rateCopEur]
  );

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const handleClose = () => {
    if (confirmation) {
      setConfirmation(null);
      setCustomerName("");
      setCustomerAddress("");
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

    const requiresAddress = deliveryType !== "dine_in";
    const cleanAddress = customerAddress.trim();
    if (requiresAddress && cleanAddress.length < 3) {
      setErrorMsg("Escribe tu dirección.");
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
          customerAddress: requiresAddress ? cleanAddress : "",
          deliveryType,
          paymentMethod,
          sessionId: getSessionId(),
          deviceType: getDeviceType(),
          website: honeypot,
          items: items.map((it) => ({
            menuItemId: it.menuItemId,
            quantity: it.quantity,
            freeToppings: it.freeToppings,
            removedIngredients: it.removedIngredients,
            selectedProteins: it.selectedProteins ?? [],
            note: it.note,
            flavor: it.flavor ?? "",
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

  const selectedPayInfo = getPaymentMethodInfo(paymentMethod);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="checkout-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex justify-end bg-black/50"
        >
          <motion.aside
            key="checkout-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-[460px] flex-col bg-white text-[#1F1F1F] shadow-2xl will-change-transform"
          >
          {/* Cabecera limpia */}
          <div className="flex items-center justify-between border-b border-[#E3E3E6] px-5 py-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#1F1F1F]">
                {confirmation ? "¡Pedido listo!" : `Tu pedido (${count})`}
              </h2>
              <p className="text-xs text-[#6B6B6B]">
                {confirmation
                  ? `Código ${confirmation.orderCode}`
                  : "Cuenta en 3 monedas y pago antes de ir a WhatsApp"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F2F2F5] text-[#303030] hover:bg-[#E5E5EA]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Cuerpo */}
          <div className="drawer-scroll-layer flex-1 overflow-y-auto px-5 py-4">
            {confirmation ? (
              <div className="space-y-4 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1E9B56]/15 text-[#1E9B56]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-[#1F1F1F]">
                    ¡Gracias, {customerName.trim()}!
                  </p>
                  <p className="mt-1 text-xs text-[#6B6B6B]">
                    Método elegido:{" "}
                    <strong className="text-[#171717]">
                      {getPaymentMethodInfo(confirmation.paymentMethod).label}
                    </strong>
                  </p>
                </div>

                {/* Resumen final 3 monedas */}
                <div className="grid grid-cols-3 gap-2 rounded-[6px] border border-[#E3E3E6] bg-[#FAFAFA] p-3 text-center">
                  <div>
                    <p className="text-[10px] font-bold text-[#6B6B6B] uppercase">Euros</p>
                    <p className="tabular-nums mt-0.5 text-sm font-extrabold text-[#171717]">
                      {formatEur(confirmation.totalEur)}
                    </p>
                  </div>
                  <div className="border-x border-[#E3E3E6] px-1">
                    <p className="text-[10px] font-bold text-[#6B6B6B] uppercase">Bolívares</p>
                    <p className="tabular-nums mt-0.5 text-sm font-extrabold text-[#171717]">
                      {formatBs(confirmation.totalBs)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#6B6B6B] uppercase">Pesos</p>
                    <p className="tabular-nums mt-0.5 text-sm font-extrabold text-[#171717]">
                      {formatCop(confirmation.totalCop)}
                    </p>
                  </div>
                </div>

                <div className="text-left">
                  <PaymentDetailsCard
                    method={confirmation.paymentMethod}
                    totalEur={confirmation.totalEur}
                    totalBs={confirmation.totalBs}
                    totalCop={confirmation.totalCop}
                  />
                </div>

                <div className="text-left">
                  {deliveryType !== "dine_in" && (
                  <div>
                    <label
                      htmlFor="customer-address"
                      className="mb-1.5 block text-xs font-bold text-[#1F1F1F]"
                    >
                      Tu dirección
                    </label>
                    <div className="flex items-center gap-2 rounded-[4px] border border-[#D4D4D8] bg-white px-3 py-2.5 focus-within:border-[#171717]">
                      <MapPin className="h-4 w-4 shrink-0 text-[#6B6B6B]" />
                      <input
                        id="customer-address"
                        type="text"
                        required
                        maxLength={180}
                        placeholder="Ej: Av. Principal, Casa 12"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        className="w-full bg-transparent text-sm text-[#1F1F1F] placeholder-[#9E9EA8] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {deliveryType === "delivery" ? (
                    <DeliveryLocationBanner />
                  ) : deliveryType === "pickup" ? (
                    <PickupReadyBanner />
                  ) : (
                    <DineInBanner />
                  )}
                </div>

                <a
                  href={confirmation.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-[46px] w-full items-center justify-center gap-2 rounded-[6px] bg-[#1E9B56] text-sm font-bold text-white transition-colors hover:bg-[#178246]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Abrir WhatsApp y enviar ahora
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] border border-[#D4D4D8] bg-white text-xs font-semibold text-[#303030] hover:bg-[#F7F7F8]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? "¡Mensaje copiado!" : "Copiar texto del pedido"}
                </button>
              </div>
            ) : (
              <form id="crispys-checkout-form" onSubmit={handleSubmit} className="space-y-5">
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

                {items.length === 0 ? (
                  <div className="rounded-[4px] border border-[#E3E3E6] bg-[#FAFAFA] p-6 text-center">
                    <p className="text-sm font-bold text-[#1F1F1F]">
                      Tu pedido está vacío
                    </p>
                    <p className="mt-1 text-xs text-[#6B6B6B]">
                      Elige tus productos del menú y vuelve aquí para enviarlo.
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#303030]">
                        Detalle de tu cuenta
                      </span>
                      <button
                        type="button"
                        onClick={onClearCart}
                        className="cursor-pointer text-xs font-semibold text-[#CF1818] hover:underline"
                      >
                        Vaciar carrito
                      </button>
                    </div>
                    <div className="divide-y divide-[#E3E3E6] rounded-[4px] border border-[#E3E3E6]">
                      {items.map((item) => {
                        const lineEur = getCartItemLineTotal(item);
                        const lineBs = toBs(lineEur, rateBsEur);
                        const lineCop = toCop(lineEur, rateCopEur);
                        return (
                          <div key={item.uid} className="p-3">
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex min-w-0 items-start gap-2.5">
                                <CrispyImage
                                  src={item.imageUrl}
                                  alt={item.name}
                                  width={120}
                                  eager
                                  className="h-14 w-14 shrink-0 rounded-[4px] border border-[#EAEAEF]"
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-[#1F1F1F]">
                                    {item.name}
                                    {item.flavor ? (
                                      <span className="ml-1.5 font-semibold text-[#B57A10]">
                                        · {item.flavor}
                                      </span>
                                    ) : null}
                                  </p>
                                  {item.selectedProteins && item.selectedProteins.length > 0 && (
                                    <p className="mt-0.5 text-[11.5px] font-semibold text-[#B57A10]">
                                      {item.selectedProteins.length === 1
                                        ? "Proteína"
                                        : "Proteínas"}
                                      : {item.selectedProteins.join(", ")}
                                    </p>
                                  )}
                                  {item.freeToppings.length > 0 && (
                                    <p className="mt-0.5 text-[11.5px] text-[#157740]">
                                      Gratis: {item.freeToppings.join(", ")}
                                    </p>
                                  )}
                                  {item.removedIngredients.length > 0 && (
                                    <p className="text-[11.5px] text-[#B45309]">
                                      {item.removedIngredients.join(", ")}
                                    </p>
                                  )}
                                  {item.withFries && (
                                    <p className="text-[11.5px] text-[#6B6B6B]">
                                      + Servicio de papas (+{formatEur(item.friesPriceEur)})
                                    </p>
                                  )}
                                  {item.extras.map((ex) => (
                                    <p key={ex.menuItemId} className="text-[11.5px] text-[#6B6B6B]">
                                      + {ex.quantity}x {ex.name}
                                    </p>
                                  ))}
                                  {item.note && (
                                    <p className="mt-0.5 text-[11.5px] italic text-[#4B4B52]">
                                      Nota: {item.note}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.uid)}
                                className="shrink-0 cursor-pointer text-[11px] font-semibold text-[#6B6B6B] hover:text-[#CF1818]"
                              >
                                Quitar
                              </button>
                            </div>

                            <div className="mt-2.5 flex items-end justify-between gap-2">
                              <div className="tabular-nums">
                                <p className="text-xs font-extrabold text-[#1F1F1F]">
                                  {formatEur(lineEur)}
                                </p>
                                <p className="text-[11px] font-medium text-[#6B6B6B]">
                                  {formatBs(lineBs)} · {formatCop(lineCop)}
                                </p>
                              </div>

                              <div className="flex items-center rounded-[4px] border border-[#D4D4D8] bg-white">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.uid, -1)}
                                  aria-label="Restar"
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#303030] hover:bg-[#F4F4F6]"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="tabular-nums w-6 text-center text-xs font-bold text-[#171717]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.uid, 1)}
                                  aria-label="Sumar"
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#303030] hover:bg-[#F4F4F6]"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Resumen de cuenta en las 3 monedas */}
                {items.length > 0 && (
                  <div className="rounded-[4px] border border-[#E3E3E6] bg-[#FAFAFA] p-3">
                    <p className="mb-2 text-[11px] font-bold tracking-wide text-[#6B6B6B] uppercase">
                      Total de tu cuenta en 3 monedas
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-[4px] border border-[#E3E3E6] bg-white py-2 px-1">
                        <p className="text-[10px] font-bold text-[#6B6B6B]">Euros (€)</p>
                        <p className="tabular-nums mt-0.5 text-xs font-extrabold text-[#171717] sm:text-sm">
                          {formatEur(totalEur)}
                        </p>
                      </div>
                      <div className="rounded-[4px] border border-[#E3E3E6] bg-white py-2 px-1">
                        <p className="text-[10px] font-bold text-[#6B6B6B]">Bolívares</p>
                        <p className="tabular-nums mt-0.5 text-xs font-extrabold text-[#171717] sm:text-sm">
                          {formatBs(totalBs)}
                        </p>
                      </div>
                      <div className="rounded-[4px] border border-[#E3E3E6] bg-white py-2 px-1">
                        <p className="text-[10px] font-bold text-[#6B6B6B]">Pesos (COP)</p>
                        <p className="tabular-nums mt-0.5 text-xs font-extrabold text-[#171717] sm:text-sm">
                          {formatCop(totalCop)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sugerencia rápida de bebidas */}
                {items.length > 0 && quickDrinks.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-bold text-[#303030]">
                      ¿Sumas alguna bebida fría?
                    </p>
                    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                      {quickDrinks.slice(0, 5).map((drink) => (
                        <button
                          key={drink.id}
                          type="button"
                          onClick={() => onQuickAddDrink(drink)}
                          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#E3E3E6] bg-[#FAFAFA] px-2.5 py-1.5 text-xs font-semibold text-[#222222] hover:border-[#E8A824]"
                        >
                          <Plus className="h-3 w-3 text-[#B57A10]" />
                          <span>{drink.name}</span>
                          <span className="tabular-nums text-[#6B6B6B]">
                            {formatEur(drink.priceEur)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Selector obligatorio de método de pago + tarjeta animada con datos */}
                {items.length > 0 && (
                  <div className="space-y-3">
                    <div>
                      <p className="mb-1.5 text-xs font-bold text-[#1F1F1F]">
                        ¿Cómo vas a pagar?
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {PAYMENT_METHODS.map((pm) => {
                          const active = paymentMethod === pm.key;
                          return (
                            <button
                              key={pm.key}
                              type="button"
                              onClick={() => setPaymentMethod(pm.key)}
                              className={`cursor-pointer rounded-[4px] border px-2.5 py-2 text-xs font-bold transition-colors ${
                                active
                                  ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                                  : "border-[#D4D4D8] bg-white text-[#303030] hover:border-[#171717]/40"
                              }`}
                            >
                              {pm.shortLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <PaymentDetailsCard
                      method={paymentMethod}
                      totalEur={totalEur}
                      totalBs={totalBs}
                      totalCop={totalCop}
                    />
                  </div>
                )}

                {/* Único dato personal: Tu nombre */}
                <div>
                  <label
                    htmlFor="customer-name"
                    className="mb-1.5 block text-xs font-bold text-[#1F1F1F]"
                  >
                    Tu nombre
                  </label>
                  <div className="flex items-center gap-2 rounded-[4px] border border-[#D4D4D8] bg-white px-3 py-2.5 focus-within:border-[#171717]">
                    <User className="h-4 w-4 shrink-0 text-[#6B6B6B]" />
                    <input
                      id="customer-name"
                      type="text"
                      required
                      maxLength={60}
                      placeholder="Ej: Carlos"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-transparent text-sm text-[#1F1F1F] placeholder-[#9E9EA8] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Tipo de servicio */}
                <div>
                  <p className="mb-1.5 text-xs font-bold text-[#1F1F1F]">
                    ¿Cómo quieres tu pedido?
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryType("delivery")}
                      className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border py-2.5 text-xs font-bold transition-colors ${
                        deliveryType === "delivery"
                          ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                          : "border-[#D4D4D8] bg-white text-[#303030] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>Delivery</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryType("pickup")}
                      className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border py-2.5 text-xs font-bold transition-colors ${
                        deliveryType === "pickup"
                          ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                          : "border-[#D4D4D8] bg-white text-[#303030] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <Store className="h-3.5 w-3.5 shrink-0" />
                      <span>Pickup</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryType("dine_in")}
                      className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border py-2.5 text-xs font-bold transition-colors ${
                        deliveryType === "dine_in"
                          ? "border-[#171717] bg-[#171717] text-[#E8A824]"
                          : "border-[#D4D4D8] bg-white text-[#303030] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <UtensilsCrossed className="h-3.5 w-3.5 shrink-0" />
                      <span>Comer aquí</span>
                    </button>
                  </div>
                </div>

                {deliveryType !== "dine_in" && (
                  <div>
                    <label
                      htmlFor="customer-address"
                      className="mb-1.5 block text-xs font-bold text-[#1F1F1F]"
                    >
                      Tu dirección
                    </label>
                    <div className="flex items-center gap-2 rounded-[4px] border border-[#D4D4D8] bg-white px-3 py-2.5 focus-within:border-[#171717]">
                      <MapPin className="h-4 w-4 shrink-0 text-[#6B6B6B]" />
                      <input
                        id="customer-address"
                        type="text"
                        required
                        maxLength={180}
                        placeholder="Ej: Av. Principal, Casa 12"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        className="w-full bg-transparent text-sm text-[#1F1F1F] placeholder-[#9E9EA8] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {deliveryType === "delivery" ? (
                  <DeliveryLocationBanner />
                ) : deliveryType === "pickup" ? (
                  <PickupReadyBanner />
                ) : (
                  <DineInBanner />
                )}

                {errorMsg && (
                  <p className="rounded-[4px] border border-[#CF1818]/30 bg-[#CF1818]/8 px-3 py-2 text-xs font-semibold text-[#CF1818]">
                    {errorMsg}
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Footer sticky del carrito */}
          {!confirmation && items.length > 0 && (
            <div className="border-t border-[#E3E3E6] bg-white p-4">
              <div className="mb-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#6B6B6B]">
                  Pago: <strong className="text-[#1F1F1F]">{selectedPayInfo.label}</strong>
                </span>
                <span className="tabular-nums font-extrabold text-[#1F1F1F]">
                  {formatEur(totalEur)} · {formatBs(totalBs)}
                </span>
              </div>
              <button
                type="submit"
                form="crispys-checkout-form"
                disabled={submitting || !storeOpen}
                className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] bg-[#171717] text-sm font-bold text-white transition-colors hover:bg-[#2E2E2E] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <MessageCircle className="h-4 w-4 text-[#25AF63]" />
                <span>
                  {submitting
                    ? "Preparando WhatsApp..."
                    : `Enviar pedido a WhatsApp · ${formatEur(totalEur)}`}
                </span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="mt-2 flex h-[40px] w-full cursor-pointer items-center justify-center rounded-[6px] border border-[#D4D4D8] bg-white text-xs font-semibold text-[#303030] hover:bg-[#FAFAFA]"
              >
                ← Seguir pidiendo
              </button>
            </div>
          )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
