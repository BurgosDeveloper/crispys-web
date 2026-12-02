import type { CartItem } from "../types";

export function formatEur(amount: number): string {
  return `€ ${amount.toFixed(2).replace(".", ",")}`;
}

export function formatEurDecimals(amount: number): string {
  return `€ ${amount.toFixed(2).replace(".", ",")}`;
}

export function toBs(eur: number, rateBsEur: number): number {
  return Number((eur * rateBsEur).toFixed(2));
}

export function toCop(eur: number, rateCopEur: number): number {
  return Math.round(eur * rateCopEur);
}

export function formatBs(bs: number): string {
  const [intPart, decPart] = bs.toFixed(2).split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Bs. ${grouped},${decPart}`;
}

export function formatCop(cop: number): string {
  const intStr = Math.round(cop).toString();
  const grouped = intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `COP ${grouped}`;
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

export function getCartMultiTotals(
  items: CartItem[],
  rateBsEur: number,
  rateCopEur: number
): { count: number; totalEur: number; totalBs: number; totalCop: number } {
  let count = 0;
  let totalEur = 0;
  let totalBs = 0;
  let totalCop = 0;

  for (const item of items) {
    const lineEur = getCartItemLineTotal(item);
    count += item.quantity;
    totalEur = Number((totalEur + lineEur).toFixed(2));
    totalBs = Number((totalBs + toBs(lineEur, rateBsEur)).toFixed(2));
    totalCop += toCop(lineEur, rateCopEur);
  }

  return { count, totalEur, totalBs, totalCop };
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

export function getCartItemSignature(item: CartItem): string {
  const toppings = [...item.freeToppings].sort().join("|");
  const removed = [...item.removedIngredients].sort().join("|");
  const proteins = (item.selectedProteins ?? [])
    .map((p) => p.trim().toLowerCase())
    .join("|");
  const extras = [...item.extras]
    .sort((a, b) => a.menuItemId - b.menuItemId)
    .map((ex) => `${ex.menuItemId}:${ex.quantity}`)
    .join("|");
  const flavor = (item.flavor ?? "").trim().toLowerCase();
  const note = item.note.trim().toLowerCase();
  return [
    item.menuItemId,
    flavor,
    proteins,
    item.withFries ? "1" : "0",
    toppings,
    removed,
    extras,
    note,
  ].join("::");
}

export function mergeCartItems(
  existing: CartItem[],
  incoming: CartItem[]
): CartItem[] {
  const next = existing.map((item) => ({ ...item }));
  for (const inc of incoming) {
    const sig = getCartItemSignature(inc);
    const matchIdx = next.findIndex((item) => getCartItemSignature(item) === sig);
    if (matchIdx !== -1) {
      next[matchIdx] = {
        ...next[matchIdx],
        quantity: next[matchIdx].quantity + inc.quantity,
      };
    } else {
      next.push(inc);
    }
  }
  return next;
}
