"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { MAX_UNIDADES } from "@/lib/compra";

export default function LibroCompra({ sku }: { sku: string }) {
  const { agregar, items, totalItems } = useCart();
  const enCarrito = items.some((item) => item.sku === sku);
  return <button type="button" onClick={() => agregar(sku)} disabled={enCarrito || totalItems >= MAX_UNIDADES} className="btn-primary btn-sm disabled:opacity-60"><ShoppingBag size={15} />{enCarrito ? "En el carrito" : "Comprar directo"}</button>;
}
