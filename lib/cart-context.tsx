"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export interface CartItem {
  diseno: string;
  cantidad: number;
}

interface CartContextValue {
  items: CartItem[];
  agregar: (diseno: string) => void;
  quitar: (diseno: string) => void;
  enCarrito: (diseno: string) => boolean;
  vaciar: () => void;
  totalItems: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "cadm-carrito";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hidratado, setHidratado] = useState(false);

  useEffect(() => {
    let activo = true;
    queueMicrotask(() => {
      if (!activo) return;

      try {
        const guardado = localStorage.getItem(STORAGE_KEY);
        if (guardado) setItems(JSON.parse(guardado));
      } catch {
        // localStorage no disponible o dato corrupto — seguimos con carrito vacío
      }
      setHidratado(true);
    });

    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (!hidratado) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hidratado]);

  // Cada diseño es una pieza única cosida a mano: solo hay 1 unidad en
  // stock por diseño, así que agregar uno ya en el carrito no hace nada.
  function agregar(diseno: string) {
    setItems((prev) => {
      if (prev.some((i) => i.diseno === diseno)) return prev;
      return [...prev, { diseno, cantidad: 1 }];
    });
  }

  function quitar(diseno: string) {
    setItems((prev) => prev.filter((i) => i.diseno !== diseno));
  }

  function enCarrito(diseno: string) {
    return items.some((i) => i.diseno === diseno);
  }

  function vaciar() {
    setItems([]);
  }

  const totalItems = items.reduce((sum, i) => sum + i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{ items, agregar, quitar, enCarrito, vaciar, totalItems }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
