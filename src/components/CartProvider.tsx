"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CartItem, Customization, Product, Variant } from "@/types";

interface CartContextType {
  items: CartItem[];
  ready: boolean;
  addItem: (product: Product, variant: Variant, customization?: Customization, quantity?: number) => void;
  removeItem: (variantId: string) => void;
  updateQty: (variantId: string, quantity: number) => void;
  clear: () => void;
  total: number;
  count: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const STORAGE_KEY = "cart";

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(loadCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const addItem = useCallback(
    (product: Product, variant: Variant, customization?: Customization, quantity = 1) => {
      const id = customization
        ? [
            "custom",
            product.slug,
            customization.stampId,
            customization.shirtColor,
            customization.position,
            variant.size,
          ].join(":")
        : variant.id;
      setItems((prev) => {
        const existing = prev.find((i) => i.variantId === id);
        if (existing) {
          return prev.map((i) =>
            i.variantId === id ? { ...i, quantity: Math.min(i.quantity + quantity, variant.stock) } : i
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            variantId: id,
            name: product.name,
            size: variant.size,
            price: product.price,
            quantity: Math.min(quantity, variant.stock),
            stock: variant.stock,
            ...(customization ? { customization } : {}),
          },
        ];
      });
    },
    []
  );

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  }, []);

  const updateQty = useCallback((variantId: string, quantity: number) => {
    if (!Number.isFinite(quantity) || quantity <= 0) {
      removeItem(variantId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.variantId === variantId ? { ...i, quantity: Math.min(Math.floor(quantity), i.stock) } : i
      )
    );
  }, [removeItem]);

  const clear = useCallback(() => setItems([]), []);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, ready, addItem, removeItem, updateQty, clear, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart deve ser usado dentro de um CartProvider");
  return ctx;
}
