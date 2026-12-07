"use client";

import Link from "next/link";
import { useState } from "react";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { PRECIO_COLUMPIO } from "@/lib/producto";
import ModalDatosEnvio, { DatosEnvio } from "@/components/ModalDatosEnvio";
import { Sparkle } from "@/components/decor";

export default function CarritoPage() {
  const { items, quitar, vaciar } = useCart();
  const [modalAbierto, setModalAbierto] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);

  const total = items.length * PRECIO_COLUMPIO;

  async function confirmar(datos: DatosEnvio) {
    setError(false);
    setCargando(true);
    try {
      const res = await fetch("/api/pago", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, ...datos }),
      });
      const data = await res.json();
      if (!res.ok || !data.initPoint) throw new Error(data.error || "Error");
      vaciar();
      window.location.href = data.initPoint;
    } catch {
      setError(true);
      setCargando(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-5 py-24 text-center">
        <div className="sticker-card mx-auto flex h-20 w-20 items-center justify-center bg-surface">
          <ShoppingBag size={34} className="text-pink-dark" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-semibold">
          Tu carrito está vacío
        </h1>
        <p className="mt-3 font-semibold text-foreground/75">
          Elige los diseños que más te gusten y agrégalos aquí para pagarlos
          todos juntos.
        </p>
        <Link href="/producto#tonos" className="btn-primary mt-7">
          Ver diseños
        </Link>
      </div>
    );
  }

  const resumen = items.map((i) => i.diseno).join(", ");

  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <span className="eyebrow">
        <Sparkle size={13} /> Tu selección
      </span>
      <h1 className="mt-4 font-display text-3xl font-semibold md:text-4xl">
        Tu carrito
      </h1>
      <p className="mt-2 text-sm font-semibold text-muted">
        Cada diseño es una pieza única cosida a mano, por eso solo puedes
        llevar 1 de cada uno.
      </p>

      <div className="mt-8 flex flex-col gap-4">
        {items.map((item) => (
          <div
            key={item.diseno}
            className="sticker-card flex flex-wrap items-center gap-4 p-4"
          >
            <div className="min-w-[140px] flex-1">
              <p className="font-display text-lg font-medium">{item.diseno}</p>
              <p className="text-sm font-bold text-muted">Pieza única</p>
            </div>
            <p className="font-display text-lg font-semibold text-pink-dark">
              ${PRECIO_COLUMPIO.toLocaleString("es-CL")}
            </p>
            <button
              type="button"
              onClick={() => quitar(item.diseno)}
              aria-label={`Quitar ${item.diseno} del carrito`}
              className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:text-pink-dark"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between rounded-lg bg-surface p-5 shadow-soft">
        <span className="font-display text-lg font-semibold">Total</span>
        <span className="font-display text-2xl font-semibold text-pink-dark">
          ${total.toLocaleString("es-CL")}
        </span>
      </div>

      <button
        type="button"
        onClick={() => setModalAbierto(true)}
        className="btn-primary mt-6 w-full"
      >
        Continuar al pago <ArrowRight size={18} />
      </button>

      <p className="mt-3 text-center text-sm font-semibold text-muted">
        Envío gratis a todo Chile · Te pediremos tu dirección en el siguiente
        paso.
      </p>

      {modalAbierto && (
        <ModalDatosEnvio
          resumen={resumen}
          cargando={cargando}
          error={error}
          onCancelar={() => !cargando && setModalAbierto(false)}
          onConfirmar={confirmar}
        />
      )}
    </div>
  );
}
