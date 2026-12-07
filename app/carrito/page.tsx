"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { productoPorSku } from "@/lib/catalogo";
import { MAX_UNIDADES, subtotalCarrito, type Cotizacion } from "@/lib/compra";
import { formatoCLP, TEXTO_DESPACHO } from "@/lib/producto";
import ModalDatosEnvio, { type DatosEnvio } from "@/components/ModalDatosEnvio";
import { Sparkle } from "@/components/decor";

export default function CarritoPage() {
  const { items, ajustar, quitar, vaciar, totalItems } = useCart();
  const [modalAbierto, setModalAbierto] = useState(false);
  const intento = useRef<{ datos: string; referencia: string } | null>(null);

  async function cotizar(comuna: string): Promise<Cotizacion> {
    const response = await fetch("/api/pago/cotizacion", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, comuna }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "No pudimos calcular el despacho.");
    return data;
  }

  async function pagar(datos: DatosEnvio, cotizacion: Cotizacion) {
    const totalEsperado = cotizacion.total;
    const pedido = JSON.stringify({ items, ...datos, totalEsperado });
    if (intento.current?.datos !== pedido) {
      const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pedido));
      const huella = Array.from(new Uint8Array(bytes), (value) => value.toString(16).padStart(2, "0")).join("");
      let referencia = crypto.randomUUID();
      try {
        const [huellaGuardada, anterior] = (sessionStorage.getItem("cadm-intento-navidad") ?? "").split(":");
        if (huellaGuardada === huella && /^[0-9a-f-]{36}$/.test(anterior)) {
          referencia = anterior as ReturnType<typeof crypto.randomUUID>;
        } else {
          sessionStorage.setItem("cadm-intento-navidad", huella + ":" + referencia);
        }
      } catch {
        // Si el almacenamiento de sesión no está disponible, el intento se conserva en memoria.
      }
      intento.current = { datos: pedido, referencia };
    }
    const response = await fetch("/api/pago", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, ...datos, totalEsperado, referencia: intento.current.referencia }),
    });
    const data = await response.json();
    if (!response.ok || !data.initPoint) throw new Error(data.error || "No pudimos abrir el pago.");
    if (data.cotizacion?.total !== totalEsperado) throw new Error("El total cambió. Vuelve a calcularlo antes de pagar.");
    window.location.assign(data.initPoint);
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <div className="sticker-card mx-auto grid h-20 w-20 place-items-center bg-surface"><ShoppingBag size={34} /></div>
        <h1 className="mt-6 font-display text-3xl font-semibold">Tu carrito está vacío</h1>
        <Link href="/producto#tonos" className="btn-primary mt-7">Ver diseños</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <span className="eyebrow"><Sparkle size={13} /> Tu selección</span>
      <h1 className="mt-4 font-display text-3xl font-semibold md:text-4xl">Tu carrito</h1>
      <ul className="mt-6 grid gap-4">
        {items.map((item) => {
          const producto = productoPorSku(item.sku)!;
          return (
            <li key={item.sku} className="sticker-card grid gap-2 p-4">
              <div className="flex justify-between gap-3">
                <span className="font-display text-lg font-semibold">{producto.nombre}</span>
                <span className="shrink-0 font-semibold text-pink-dark">{formatoCLP(producto.precio * item.cantidad)}</span>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => ajustar(item.sku, -1)} disabled={item.cantidad <= 1}
                  aria-label={"Reducir cantidad de " + producto.nombre}
                  className="min-h-[44px] min-w-[44px] rounded-full bg-background font-bold disabled:opacity-40">−</button>
                <span className="min-w-6 text-center font-bold">{item.cantidad}</span>
                <button type="button" onClick={() => ajustar(item.sku, 1)} disabled={totalItems >= MAX_UNIDADES}
                  aria-label={"Aumentar cantidad de " + producto.nombre}
                  className="min-h-[44px] min-w-[44px] rounded-full bg-background font-bold disabled:opacity-40">+</button>
                <button type="button" onClick={() => quitar(item.sku)} aria-label={"Quitar " + producto.nombre}
                  className="ml-auto grid min-h-[44px] min-w-[44px] place-items-center rounded-full text-pink-dark">
                  <Trash2 size={18} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex justify-between rounded-lg bg-surface p-5 shadow-soft">
        <span className="font-semibold">Subtotal</span>
        <span className="font-display text-xl font-semibold text-pink-dark">{formatoCLP(subtotalCarrito(items))}</span>
      </div>
      <p className="mt-3 text-sm font-semibold text-muted">{TEXTO_DESPACHO} Calcula el total con tu comuna.</p>
      <button type="button" onClick={() => setModalAbierto(true)} className="btn-primary mt-5 min-h-[44px] w-full">
        Datos de envío <ArrowRight size={18} />
      </button>
      <button type="button" onClick={vaciar} className="mt-2 min-h-[44px] px-1 text-sm font-semibold text-muted">Vaciar carrito</button>
      {modalAbierto && <ModalDatosEnvio onCancelar={() => setModalAbierto(false)} onCotizar={cotizar} onPagar={pagar} />}
    </div>
  );
}
