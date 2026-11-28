import type { PaymentMethod } from "../types";

export interface PaymentMethodInfo {
  key: PaymentMethod;
  label: string;
  shortLabel: string;
  subtitle: string;
  focusCurrency: "bs" | "cop" | "eur";
  isDigital: boolean;
  fields: Array<{ label: string; value: string }>;
  copyText: string;
}

export const PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    key: "pago_movil",
    label: "Pago Móvil",
    shortLabel: "Pago Móvil",
    subtitle: "Banco Banesco · En Bolívares",
    focusCurrency: "bs",
    isDigital: true,
    fields: [
      { label: "Cédula", value: "17.875.053" },
      { label: "Teléfono", value: "04247233577" },
      { label: "Banco", value: "Banco Banesco" },
    ],
    copyText: "Pago Móvil Banco Banesco | CI: 17.875.053 | Tel: 04247233577",
  },
  {
    key: "binance",
    label: "Binance",
    shortLabel: "Binance",
    subtitle: "Pago rápido por correo",
    focusCurrency: "eur",
    isDigital: true,
    fields: [{ label: "Correo Binance", value: "CARLOS94SANCHEZ18@GMAIL.COM" }],
    copyText: "CARLOS94SANCHEZ18@GMAIL.COM",
  },
  {
    key: "bancolombia",
    label: "Bancolombia",
    shortLabel: "Bancolombia",
    subtitle: "Cuenta Ahorro · En Pesos (COP)",
    focusCurrency: "cop",
    isDigital: true,
    fields: [
      { label: "Cuenta", value: "824-000134-80" },
      { label: "Tipo", value: "Ahorro" },
    ],
    copyText: "Bancolombia Ahorro: 824-000134-80",
  },
  {
    key: "zelle",
    label: "Zelle",
    shortLabel: "Zelle",
    subtitle: "Transferencia directa",
    focusCurrency: "eur",
    isDigital: true,
    fields: [{ label: "Correo Zelle", value: "INGENIEROSANCHEZ23@GMAIL.COM" }],
    copyText: "INGENIEROSANCHEZ23@GMAIL.COM",
  },
  {
    key: "efectivo",
    label: "Efectivo",
    shortLabel: "Efectivo",
    subtitle: "Paga al recibir o retirar",
    focusCurrency: "eur",
    isDigital: false,
    fields: [
      {
        label: "Cómo pagas",
        value: "En efectivo (€, Bs. o COP) al entregar o retirar",
      },
    ],
    copyText: "",
  },
];

export function getPaymentMethodInfo(key: PaymentMethod): PaymentMethodInfo {
  return PAYMENT_METHODS.find((m) => m.key === key) ?? PAYMENT_METHODS[0];
}
