"use client";

import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Sparkle } from "@/components/decor";
import { useCart } from "@/lib/cart-context";
import type { ProductoCatalogo } from "@/lib/catalogo";
import { MAX_UNIDADES } from "@/lib/compra";
import { formatoCLP, TEXTO_DESPACHO } from "@/lib/producto";

type Disponibilidad = Record<string, "disponible" | "agotado">;
const WSP = "https://wa.me/56937661841?text=";

function TonoCard({ producto, estado }: { producto: ProductoCatalogo; estado?: Disponibilidad[string] }) {
  const [fotoActiva, setFotoActiva] = useState(0);
  const { agregar, items, totalItems } = useCart();
  const enCarrito = items.some((item) => item.sku === producto.sku);
  const foto = producto.fotos[fotoActiva] ?? producto.fotos[0];

  return (
    <article className="sticker-card min-w-0 overflow-hidden">
      {foto ? (
        <div className="bg-background">
          {/* La foto proporcionada se muestra completa y con su proporción original. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt={"Columpio " + producto.nombre} loading="lazy"
            className="aspect-square w-full object-contain" />
          {producto.fotos.length > 1 && (
            <button type="button" onClick={() => setFotoActiva((i) => (i + 1) % producto.fotos.length)}
              className="min-h-[44px] w-full px-4 text-sm font-bold text-pink-dark">
              Ver otra foto
            </button>
          )}
        </div>
      ) : (
        <p className="flex min-h-24 items-center justify-center bg-background px-4 text-sm font-semibold text-muted">
          Fotografía pendiente
        </p>
      )}
      <div className="flex flex-col gap-2 p-4">
        <h3 className="font-display text-lg font-semibold">{producto.nombre}</h3>
        <p className="font-semibold text-pink-dark">{formatoCLP(producto.precio)}</p>
        {!estado && <p className="text-sm font-semibold text-muted">Disponibilidad por confirmar</p>}
        {estado === "agotado" && <p className="text-sm font-semibold text-muted">Agotado</p>}
        {estado === "disponible" && (
          <button type="button" onClick={() => agregar(producto.sku)}
            disabled={enCarrito || totalItems >= MAX_UNIDADES}
            className="btn-primary min-h-[44px] w-full !px-3 text-center disabled:opacity-60">
            <ShoppingBag size={16} />
            {enCarrito ? "Ya está en tu carrito" : "Agregar al carrito"}
          </button>
        )}
        <a href={WSP + encodeURIComponent("Hola, me interesa el columpio " + producto.nombre)}
          target="_blank" rel="noopener noreferrer" className="btn-secondary min-h-[44px] w-full !px-3 text-center">
          Consultar por WhatsApp
        </a>
      </div>
    </article>
  );
}

export default function TonosSection({ productos }: { productos: readonly ProductoCatalogo[] }) {
  const [disponibilidad, setDisponibilidad] = useState<Disponibilidad>({});

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/catalogo", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data?.disponibilidad) setDisponibilidad(data.disponibilidad); })
      .catch(() => { /* Las tarjetas conservan el estado por confirmar. */ });
    return () => controller.abort();
  }, []);

  return (
    <section id="tonos" className="mt-24">
      <span className="eyebrow"><Sparkle size={13} /> Elige el tuyo</span>
      <h2 className="mt-4 font-display text-3xl font-semibold md:text-4xl">Diseños de Navidad</h2>
      <p className="mt-3 max-w-lg text-foreground/75">{TEXTO_DESPACHO}</p>
      <div className="mt-8 grid gap-4 min-[390px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {productos.map((producto) => (
          <TonoCard key={producto.sku} producto={producto} estado={disponibilidad[producto.sku]} />
        ))}
      </div>
    </section>
  );
}
