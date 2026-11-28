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
  available: boolean;
  sortOrder: number;
}

export interface StoreSettings {
  storeOpen: boolean;
  closedMessage: string;
  whatsappNumber: string;
  friesServicePrice: number;
  announcementText: string;
}

export interface FreeTopping {
  id: string;
  name: string;
  image: string;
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
  note: string;
  withFries: boolean;
  friesPriceEur: number;
  extras: CartExtra[];
}

export type DeliveryType = "delivery" | "pickup";

export interface OrderConfirmation {
  orderCode: string;
  totalEur: number;
  whatsappUrl: string;
  whatsappMessage: string;
}
