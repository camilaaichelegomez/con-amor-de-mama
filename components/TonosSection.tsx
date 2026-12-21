"use client";

import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { trackMetaEvent } from "@/components/MetaPixel";
import { Sparkle } from "@/components/decor";
import { useCart } from "@/lib/cart-context";
import type { ProductoCatalogo } from "@/lib/catalogo";
import { MAX_UNIDADES } from "@/lib/compra";
import { formatoCLP, textoDespacho } from "@/lib/producto";

type Estado = "disponible" | "agotado";
interface Publicado extends ProductoCatalogo { estado: Estado; regular: number }
const WSP = "https://wa.me/56937661841?text=";

function TonoCard({ producto, estado, regular }: { producto: ProductoCatalogo; estado?: Estado; regular?: number }) {
  const [fotoActiva, setFotoActiva] = useState(0);
  const { agregar, items, totalItems } = useCart();
  const enCarrito = items.some((item) => item.sku === producto.sku);
  const foto = producto.fotos[fotoActiva] ?? producto.fotos[0];
  useEffect(() => {
    trackMetaEvent("ViewContent", { content_name: producto.nombre, content_ids: [producto.sku], value: producto.precio, currency: "CLP" });
  }, [producto.nombre, producto.precio, producto.sku]);

  function agregarProducto() {
    trackMetaEvent("AddToCart", { content_name: producto.nombre, content_ids: [producto.sku], value: producto.precio, currency: "CLP" });
    agregar(producto.sku);
  }

  return (
    <article id={"modelo-"+producto.sku} className="sticker-card min-w-0 overflow-hidden">
      {foto ? (
        <div className="bg-background">
          {/* La foto proporcionada se muestra completa y con su proporción original. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt={"Foto de " + producto.nombre} loading="lazy"
            className="aspect-square w-full object-contain" />
          {producto.fotos.length > 1 && (
            <button type="button" onClick={() => setFotoActiva((i) => (i + 1) % producto.fotos.length)}
              className="min-h-[44px] w-full px-4 text-sm font-bold text-pink-dark">
              Ver otra foto ({fotoActiva + 1} de {producto.fotos.length})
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
        <p className="font-semibold text-pink-dark">{formatoCLP(producto.precio)} {regular && regular>producto.precio ? <del className="text-sm text-muted">{formatoCLP(regular)}</del> : null}</p>
        {producto.descripcion && <p className="text-sm text-foreground/80">{producto.descripcion}</p>}
        {!estado && <p className="text-sm font-semibold text-muted">Disponibilidad por confirmar</p>}
        {estado === "agotado" && <p className="text-sm font-semibold text-muted">Agotado</p>}
        {estado === "disponible" && (
            <button type="button" onClick={agregarProducto}
            disabled={enCarrito || totalItems >= MAX_UNIDADES}
            className="btn-primary min-h-[44px] w-full !px-2 !text-base text-center disabled:opacity-60">
            <ShoppingBag size={16} />
            {enCarrito ? "Ya está en tu carrito" : "Agregar al carrito"}
          </button>
        )}
        <a href={WSP + encodeURIComponent("Hola, me interesa " + producto.nombre)}
          target="_blank" rel="noopener noreferrer" className="btn-secondary min-h-[44px] w-full !px-2 !text-base text-center">
          Consultar por WhatsApp
        </a>
      </div>
    </article>
  );
}

export default function TonosSection({ productos }: { productos: readonly ProductoCatalogo[] }) {
  const [catalogo, setCatalogo] = useState<{productos:Publicado[];despacho:number} | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/catalogo", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (Array.isArray(data?.productos)) setCatalogo(data); })
      .catch(() => { /* Las tarjetas conservan el estado por confirmar. */ });
    return () => controller.abort();
  }, []);

  return (
    <section id="tonos" className="mt-10">
      <span className="eyebrow"><Sparkle size={13} /> Elige el tuyo</span>
      <h2 className="mt-4 font-display text-3xl font-semibold md:text-4xl">Elige un estampado</h2>
      <p className="mt-3 max-w-lg text-foreground/75">{textoDespacho(catalogo?.despacho)}</p>
      {catalogo && !catalogo.productos.some(p=>p.categoria==="columpios") && <p className="mt-4 text-muted">La tienda aún no tiene productos publicados.</p>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 ">
        {catalogo ? catalogo.productos.filter((producto) => producto.categoria === "columpios").map((producto) => (
          <TonoCard key={producto.sku} producto={producto} estado={producto.estado} regular={producto.regular} />
        )) : productos.map((producto) => <TonoCard key={producto.sku} producto={producto} />)}
      </div>
    </section>
  );
}
