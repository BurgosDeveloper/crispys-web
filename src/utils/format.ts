import type { CartItem } from "../types";

export function formatEur(amount: number): string {
  return `€ ${amount.toFixed(2).replace(".", ",")}`;
}

export function formatEurDecimals(amount: number): string {
  return `€ ${amount.toFixed(2).replace(".", ",")}`;
}

export function getCartItemUnitTotal(item: CartItem): number {
  const extrasSum = item.extras.reduce((acc, ex) => acc + ex.priceEur * ex.quantity, 0);
  const fries = item.withFries ? item.friesPriceEur : 0;
  return Number((item.unitPriceEur + fries + extrasSum).toFixed(2));
}

export function getCartItemLineTotal(item: CartItem): number {
  return Number((getCartItemUnitTotal(item) * item.quantity).toFixed(2));
}

export function getCartTotals(items: CartItem[]): { count: number; totalEur: number } {
  let count = 0;
  let totalEur = 0;
  for (const item of items) {
    count += item.quantity;
    totalEur += getCartItemLineTotal(item);
  }
  return { count, totalEur: Number(totalEur.toFixed(2)) };
}

const REMOVABLE_CATALOG: Array<{ match: string; label: string }> = [
  { match: "lechuga", label: "Sin lechuga" },
  { match: "tomate", label: "Sin tomate" },
  { match: "cebolla", label: "Sin cebolla" },
  { match: "pepinillos", label: "Sin pepinillos" },
  { match: "papas ralladas", label: "Sin papas ralladas" },
  { match: "huevo frito", label: "Sin huevo frito" },
  { match: "tocineta", label: "Sin tocineta" },
  { match: "queso", label: "Sin queso" },
  { match: "salsa de la casa", label: "Sin salsa de la casa" },
  { match: "salsa smash", label: "Sin salsa smash" },
  { match: "salsa tasty", label: "Sin salsa tasty" },
];

export function getRemovableIngredients(description: string): string[] {
  const lower = description.toLowerCase();
  const found: string[] = [];
  for (const entry of REMOVABLE_CATALOG) {
    if (lower.includes(entry.match)) {
      found.push(entry.label);
    }
  }
  return found;
}
