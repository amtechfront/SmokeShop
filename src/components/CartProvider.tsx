"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CartItem, Product } from "@/types";

interface CartContextType {
  items: CartItem[];
  ready: boolean;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, quantity: number) => void;
  clear: () => void;
  total: number;
  count: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const STORAGE_KEY = "cart";
const LEGACY_STORAGE_KEY = "cart-tabacaria";

function loadCart(): CartItem[] {
  try {
    // Migração: se existir chave antiga e nada na nova, migra e apaga a antiga.
    const novo = localStorage.getItem(STORAGE_KEY);
    const antigo = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!novo && antigo) {
      try {
        const parsed: unknown = JSON.parse(antigo);
        if (Array.isArray(parsed)) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          localStorage.removeItem(LEGACY_STORAGE_KEY);
          return parsed as CartItem[];
        }
      } catch {
        // Se falhar, segue sem migrar.
      }
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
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
    // Carregar o carrinho salvo no navegador é a sincronização com um sistema externo (localStorage).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(loadCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock) } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          unit: product.unit,
          price: product.price,
          quantity: Math.min(quantity, product.stock),
          stock: product.stock,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const updateQty = useCallback(
    (productId: string, quantity: number) => {
      if (!Number.isFinite(quantity) || quantity <= 0) {
        removeItem(productId);
        return;
      }
      setItems((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(Math.floor(quantity), i.stock) } : i))
      );
    },
    [removeItem]
  );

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
