import type { CartItem } from "../types";

export function formatEur(amount: number): string {
  const fixed = amount.toFixed(2).replace(".", ",");
  return `${fixed.endsWith(",00") ? fixed.slice(0, -3) : fixed}€`;
}

export function formatEurDecimals(amount: number): string {
  return `${amount.toFixed(2).replace(".", ",")}€`;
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
