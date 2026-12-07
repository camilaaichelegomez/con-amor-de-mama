"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { cantidadTotal, leerCarrito, MAX_UNIDADES, type ItemCarrito } from "./compra";

interface CartContextValue {
  items: ItemCarrito[];
  agregar: (sku: string) => void;
  quitar: (sku: string) => void;
  ajustar: (sku: string, delta: number) => void;
  vaciar: () => void;
  totalItems: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "cadm-carrito-navidad";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [hidratado, setHidratado] = useState(false);

  useEffect(() => {
    let activo = true;
    queueMicrotask(() => {
      if (!activo) return;
      try {
        const guardado = localStorage.getItem(STORAGE_KEY);
        if (guardado) setItems(leerCarrito(JSON.parse(guardado)) ?? []);
      } catch {
        // El carrito puede operar en memoria sin almacenamiento.
      }
      setHidratado(true);
    });
    return () => { activo = false; };
  }, []);

  useEffect(() => {
    if (!hidratado) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // El carrito actual sigue disponible en memoria.
    }
  }, [items, hidratado]);

  function agregar(sku: string) {
    setItems((prev) => {
      if (prev.some((item) => item.sku === sku)) return prev;
      return leerCarrito([...prev, { sku, cantidad: 1 }]) ?? prev;
    });
  }

  function ajustar(sku: string, delta: number) {
    setItems((prev) => {
      if (delta > 0 && cantidadTotal(prev) >= MAX_UNIDADES) return prev;
      return leerCarrito(prev.map((item) => item.sku === sku
        ? { ...item, cantidad: Math.max(1, item.cantidad + delta) }
        : item)) ?? prev;
    });
  }

  return (
    <CartContext.Provider value={{
      items, agregar, ajustar,
      quitar: (sku) => setItems((prev) => prev.filter((item) => item.sku !== sku)),
      vaciar: () => setItems([]),
      totalItems: cantidadTotal(items),
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart requiere CartProvider");
  return ctx;
}
