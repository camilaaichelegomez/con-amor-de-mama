"use client";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Sparkle } from "@/components/decor";
import { useCart } from "@/lib/cart-context";
import { PRECIO_COLUMPIO } from "@/lib/producto";

const WSP = "56937661841";

type Tono = {
  nombre: string;
  foto1: string;
  foto2: string;
  agotado?: boolean;
};

const TONOS: Tono[] = [
  { nombre: "Elefantes Mezclilla", foto1: "/tonos/elefantesmezclilla.jpg",  foto2: "/tonos/elefantesmezclilla2.jpg" },
  { nombre: "Elefantes Rosa",      foto1: "/tonos/elefantesrosado.jpg",     foto2: "/tonos/elefantesrosado2.jpg" },
  { nombre: "Elefantes Verde",     foto1: "/tonos/elfantesverde.jpg",       foto2: "/tonos/elefantesverde2.jpg" },
  { nombre: "Estrellas Café",      foto1: "/tonos/estrellascafe.jpg",       foto2: "/tonos/estrellascafe2.jpg" },
  { nombre: "Estrellas Turquesa",  foto1: "/tonos/estrellasturquesa.jpg",   foto2: "/tonos/estrellasturquesa2.jpg" },
  { nombre: "Nubes Gris",          foto1: "/tonos/nubes.jpg",               foto2: "/tonos/nubes2.jpg" },
  { nombre: "Nubes Rosa",          foto1: "/tonos/nubesrosada.jpg",         foto2: "/tonos/nubesrosada2.jpg" },
  { nombre: "Perritos Azul",       foto1: "/tonos/perritosazul.jpg",        foto2: "/tonos/perritosazul2.jpg" },
  { nombre: "Perritos Mezclilla",  foto1: "/tonos/perritosmezclilla.jpg",   foto2: "/tonos/perritosmezclilla2.jpg" },
  { nombre: "Sandía",              foto1: "/tonos/sandia.jpg",              foto2: "/tonos/sandia2.jpg" },
  { nombre: "Unicornio Rosa",      foto1: "/tonos/unicorniorosado.jpg",     foto2: "/tonos/unicorniorosado2.jpg" },
  { nombre: "Unicornio Verde",     foto1: "/tonos/unicornioverde.jpg",      foto2: "/tonos/unicornioverde2.jpg" },
];

function TonoCard({ t, index }: { t: Tono; index: number }) {
  const [hover, setHover] = useState(false);
  const { agregar, enCarrito } = useCart();
  const yaEnCarrito = enCarrito(t.nombre);

  function handleAgregar() {
    if (yaEnCarrito) return;
    agregar(t.nombre);
  }

  return (
    <div
      className={`sticker-card overflow-hidden ${
        index % 2 === 0 ? "rotate-[-1deg]" : "rotate-[1deg]"
      }`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="relative aspect-square overflow-hidden rounded-t-[25px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={t.foto1}
          alt={`Columpio ergonómico diseño ${t.nombre}`}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${hover ? "opacity-0" : "opacity-100"}`}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={t.foto2}
          alt={`Columpio ergonómico diseño ${t.nombre}, segunda vista`}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${hover ? "opacity-100" : "opacity-0"}`}
        />
        {t.agotado && (
          <span className="badge badge-pink absolute left-3 top-3">Agotado</span>
        )}
      </div>

      <div className="flex flex-col gap-2.5 px-4 py-3.5">
        <span className="font-display text-base font-medium">{t.nombre}</span>
        {!t.agotado && (
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <a
              href={`https://wa.me/${WSP}?text=${encodeURIComponent(
                `Hola, me interesa el columpio ${t.nombre}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full !px-4 !py-2 !text-[15px] sm:w-auto sm:shrink-0"
            >
              Lo quiero
            </a>
            <button
              type="button"
              onClick={handleAgregar}
              disabled={yaEnCarrito}
              className="btn-secondary w-full !px-4 !py-2 !text-[15px] disabled:opacity-60 sm:w-auto sm:shrink-0"
            >
              <ShoppingBag size={16} />
              {yaEnCarrito ? "Ya está en tu carrito" : "Agregar al carrito"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TonosSection() {
  return (
    <section id="tonos" className="mt-24">
      <span className="eyebrow">
        <Sparkle size={13} /> Elige el tuyo
      </span>
      <h2 className="mt-4 font-display text-3xl font-semibold md:text-4xl">
        Nuestros diseños
      </h2>
      <p className="mt-3 max-w-lg text-foreground/75">
        Cada columpio viene en distintos diseños, todos cosidos a mano, a{" "}
        {PRECIO_COLUMPIO.toLocaleString("es-CL")} con envío gratis. ¿Vas a llevar
        más de uno? Agrégalos al carrito y paga todos juntos.
      </p>

      <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
        {TONOS.map((t, i) => (
          <TonoCard key={t.nombre} t={t} index={i} />
        ))}
      </div>

      <p className="mt-8 text-sm font-semibold text-muted">
        ¿No ves tu diseño favorito? Escríbenos por WhatsApp y te contamos qué
        hay disponible.
      </p>
    </section>
  );
}
