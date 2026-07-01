"use client";
import { useState } from "react";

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

function TonoCard({ t }: { t: Tono }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      className="group overflow-hidden rounded-3xl border border-line bg-white/70 transition-shadow hover:shadow-lg"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="relative aspect-square overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={t.foto1}
          alt={`Columpio ${t.nombre}`}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${hover ? "opacity-0" : "opacity-100"}`}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={t.foto2}
          alt={`Columpio ${t.nombre} - vista 2`}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${hover ? "opacity-100" : "opacity-0"}`}
        />
        {t.agotado && (
          <span className="absolute left-3 top-3 rounded-full bg-foreground/80 px-3 py-1 text-xs font-semibold text-white">
            Agotado
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 px-4 py-3.5">
        <span className="font-serif text-lg font-semibold">{t.nombre}</span>
        {!t.agotado && (
          <a
            href={`https://wa.me/${WSP}?text=${encodeURIComponent(
              `Hola! Me interesa el columpio ${t.nombre} 🤍`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-rosa-deep px-4 py-1.5 text-sm font-semibold text-white transition-transform hover:scale-105"
          >
            Lo quiero
          </a>
        )}
      </div>
    </div>
  );
}

export default function TonosSection() {
  return (
    <section id="tonos" className="mt-20">
      <div className="text-center">
        <span className="text-sm font-semibold uppercase tracking-wide text-tierra">
          Elige el tuyo
        </span>
        <h2 className="mt-2 font-serif text-3xl font-bold">Nuestros diseños</h2>
        <p className="mx-auto mt-3 max-w-xl text-foreground/70">
          Cada columpio viene en distintos diseños y colores, todos hechos a mano. Pasa el mouse
          sobre cada uno para ver otro ángulo. 🌈
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {TONOS.map((t) => (
          <TonoCard key={t.nombre} t={t} />
        ))}
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        ¿No ves tu diseño favorito? Escríbenos y te contamos qué hay disponible.
      </p>
    </section>
  );
}
