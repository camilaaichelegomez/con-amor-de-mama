"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Trash2, ArrowRight } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { productoPorSku, type ProductoCatalogo } from "@/lib/catalogo";
import { MAX_UNIDADES, type Cotizacion } from "@/lib/compra";
import { formatoCLP, textoDespacho } from "@/lib/producto";
import ModalDatosEnvio, { type DatosEnvio } from "@/components/ModalDatosEnvio";
import { Sparkle } from "@/components/decor";

export default function CarritoPage() {
  const { items, ajustar, quitar, vaciar, totalItems } = useCart();
  const [modalAbierto, setModalAbierto] = useState(false);
  const [catalogo,setCatalogo] = useState<{productos:ProductoCatalogo[];despacho:number;pagoEnLinea:boolean}|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/catalogo",{signal:controller.signal}).then((r)=>r.json()).then((data)=>{
      if (Array.isArray(data?.productos)) setCatalogo(data);
    }).catch(()=>{});
    return ()=>controller.abort();
  },[]);
  const productos=items.map((item)=>({item,producto:catalogo ? catalogo.productos.find((p)=>p.sku===item.sku) : productoPorSku(item.sku)}));
  const subtotal=productos.every(({producto})=>producto) ? productos.reduce((s,{item,producto})=>s+(producto?.precio ?? 0)*item.cantidad,0) : null;
  const consulta = [
    "Hola, ¿me confirmas disponibilidad y despacho de estos columpios?",
    ...productos.map(({item, producto}) => item.cantidad + " × " + (producto?.nombre ?? item.sku)),
  ].join("\n");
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
        <Image unoptimized className="mx-auto" src="/identidad/pajarito.webp" alt="" width={104} height={104} />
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
        {productos.map(({item,producto}) => {
          const nombre=producto?.nombre ?? "Producto no disponible";
          return (
            <li key={item.sku} className="sticker-card grid gap-2 p-4">
              <div className="flex justify-between gap-3">
                <span className="font-display text-lg font-semibold">{nombre}</span>
                <span className="shrink-0 font-semibold text-pink-dark">{producto ? formatoCLP(producto.precio * item.cantidad) : "Sin precio"}</span>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => ajustar(item.sku, -1)} disabled={item.cantidad <= 1}
                  aria-label={"Reducir cantidad de " + nombre}
                  className="min-h-[44px] min-w-[44px] rounded-full bg-background font-bold disabled:opacity-40">−</button>
                <span className="min-w-6 text-center font-bold">{item.cantidad}</span>
                <button type="button" onClick={() => ajustar(item.sku, 1)} disabled={totalItems >= MAX_UNIDADES}
                  aria-label={"Aumentar cantidad de " + nombre}
                  className="min-h-[44px] min-w-[44px] rounded-full bg-background font-bold disabled:opacity-40">+</button>
                <button type="button" onClick={() => quitar(item.sku)} aria-label={"Quitar " + nombre}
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
        <span className="font-display text-xl font-semibold text-pink-dark">{subtotal===null ? "Por confirmar" : formatoCLP(subtotal)}</span>
      </div>
      {catalogo?.pagoEnLinea && subtotal !== null ? <>
      <p className="mt-3 text-sm font-semibold text-muted">{textoDespacho(catalogo?.despacho)} Calcula el total con tu comuna.</p>
      <button type="button" onClick={() => setModalAbierto(true)} className="btn-primary mt-5 min-h-[44px] w-full">
        Datos de envío <ArrowRight size={18} />
      </button>
      </> : subtotal !== null ? (
        <div className="mt-5">
          <p className="text-sm">Confirma la disponibilidad, el despacho y la forma de pago por WhatsApp. Agregar al carrito no reserva unidades.</p>
          <a className="btn-primary mt-4 w-full" target="_blank" rel="noopener noreferrer"
            href={"https://wa.me/56937661841?text=" + encodeURIComponent(consulta)}>
            Consultar carrito por WhatsApp <ArrowRight size={18} />
          </a>
        </div>
      ) : <p role="alert">Quita los productos que ya no están disponibles para continuar.</p>}
      <button type="button" onClick={vaciar} className="mt-2 min-h-[44px] px-1 text-sm font-semibold text-muted">Vaciar carrito</button>
      {modalAbierto && <ModalDatosEnvio despacho={catalogo?.despacho} onCancelar={() => setModalAbierto(false)} onCotizar={cotizar} onPagar={pagar} />}
    </div>
  );
}
