export type CategoryKey =
  | "all"
  | "burgers"
  | "specials"
  | "nuggets"
  | "extras"
  | "drinks";

export interface MenuItem {
  id: number;
  slug: string;
  name: string;
  category: Exclude<CategoryKey, "all">;
  description: string;
  priceEur: number;
  imageUrl: string;
  badge: string | null;
  supportsToppings: boolean;
  supportsFries: boolean;
  requiresFlavor?: boolean;
  defaultProteins?: string[];
  available: boolean;
  sortOrder: number;
}

export interface SodaFlavor {
  id: number;
  name: string;
  available: boolean;
  sortOrder?: number;
}

export interface ProteinOption {
  id: number;
  name: string;
  available: boolean;
  sortOrder?: number;
}

export interface StoreSettings {
  storeOpen: boolean;
  closedMessage: string;
  whatsappNumber: string;
  friesServicePrice: number;
  announcementText: string;
  rateBsEur: number;
  rateCopEur: number;
}

export interface FreeTopping {
  id: string | number;
  name: string;
  image: string;
  available?: boolean;
  sortOrder?: number;
}

export interface CartExtra {
  menuItemId: number;
  name: string;
  priceEur: number;
  quantity: number;
}

export interface CartItem {
  uid: string;
  menuItemId: number;
  slug: string;
  name: string;
  category: MenuItem["category"];
  imageUrl: string;
  unitPriceEur: number;
  quantity: number;
  freeToppings: string[];
  removedIngredients: string[];
  selectedProteins?: string[];
  note: string;
  flavor?: string;
  withFries: boolean;
  friesPriceEur: number;
  extras: CartExtra[];
}

export type DeliveryType = "delivery" | "pickup" | "dine_in";

export type PaymentMethod =
  | "pago_movil"
  | "binance"
  | "bancolombia"
  | "zelle"
  | "efectivo";

export interface OrderConfirmation {
  orderCode: string;
  paymentMethod: PaymentMethod;
  totalEur: number;
  totalBs: number;
  totalCop: number;
  whatsappUrl: string;
  whatsappMessage: string;
}
