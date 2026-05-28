"use client";

import { create } from "zustand";
import type { MenuItem, Restaurant } from "@/lib/data";

export type CartLine = {
  item: MenuItem;
  restaurantId: string;
  restaurantName: string;
  quantity: number;
};

type CartState = {
  lines: CartLine[];
  addItem: (restaurant: Restaurant, item: MenuItem) => void;
  removeItem: (itemId: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>((set) => ({
  lines: [],
  addItem: (restaurant, item) =>
    set((state) => {
      const existing = state.lines.find((line) => line.item.id === item.id);

      if (existing) {
        return {
          lines: state.lines.map((line) =>
            line.item.id === item.id
              ? { ...line, quantity: line.quantity + 1 }
              : line
          )
        };
      }

      return {
        lines: [
          ...state.lines,
          {
            item,
            restaurantId: restaurant.id,
            restaurantName: restaurant.name,
            quantity: 1
          }
        ]
      };
    }),
  removeItem: (itemId) =>
    set((state) => {
      const line = state.lines.find((entry) => entry.item.id === itemId);

      if (!line) {
        return state;
      }

      if (line.quantity === 1) {
        return {
          lines: state.lines.filter((entry) => entry.item.id !== itemId)
        };
      }

      return {
        lines: state.lines.map((entry) =>
          entry.item.id === itemId
            ? { ...entry, quantity: entry.quantity - 1 }
            : entry
        )
      };
    }),
  clear: () => set({ lines: [] })
}));

export function selectCartSummary(lines: CartLine[]) {
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce(
    (sum, line) => sum + line.item.price * line.quantity,
    0
  );

  return { itemCount, subtotal };
}
