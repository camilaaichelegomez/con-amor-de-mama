"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Clock } from "lucide-react";
import type { ArticuloMeta } from "@/lib/articulos";

export default function ArticulosExplorer({ articulos }: { articulos: ArticuloMeta[] }) {
  const categorias = Array.from(new Set(articulos.map((a) => a.categoria)));
  const [activa, setActiva] = useState<string | null>(null);

  const filtrados = activa ? articulos.filter((a) => a.categoria === activa) : articulos;
  const [destacado, ...resto] = filtrados;

  return (
    <div>
      {/* ── Filtro de categorías ── */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiva(null)}
          className={`rounded-md px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
            activa === null
              ? "bg-rosa-deep text-white"
              : "border border-line bg-background text-tierra-deep hover:border-tierra"
          }`}
        >
          Todos
        </button>
        {categorias.map((c) => (
          <button
            key={c}
            onClick={() => setActiva(c === activa ? null : c)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
              activa === c
                ? "bg-rosa-deep text-white"
                : "border border-line bg-background text-tierra-deep hover:border-tierra"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* ── Destacado ── */}
      {destacado && (
        <Link
          href={`/articulos/${destacado.slug}`}
          className="group mt-8 grid gap-6 overflow-hidden rounded-xl border border-line bg-background transition-colors hover:border-tierra md:grid-cols-2"
        >
          <div className="relative overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={destacado.imagen}
              alt={destacado.titulo}
              className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] md:h-full"
            />
            <span className="absolute left-4 top-4 rounded-md bg-background/95 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-tierra-deep">
              {destacado.categoria}
            </span>
          </div>
          <div className="flex flex-col justify-center p-7 md:p-10">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted">
              {destacado.fechaLegible}
              <span className="text-line">·</span>
              <Clock size={12} /> {destacado.lecturaMin} min
            </span>
            <h2 className="mt-3 font-serif text-3xl font-bold leading-snug group-hover:text-rosa-deep md:text-4xl">
              {destacado.titulo}
            </h2>
            <p className="mt-3 leading-relaxed text-foreground/70">{destacado.resumen}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-rosa-deep">
              Leer artículo <ArrowRight size={15} />
            </span>
          </div>
        </Link>
      )}

      {/* ── Grid ── */}
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {resto.map((a) => (
          <Link
            key={a.slug}
            href={`/articulos/${a.slug}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-line bg-background transition-colors hover:border-tierra"
          >
            <div className="relative overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={a.imagen}
                alt={a.titulo}
                className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <span className="absolute left-3 top-3 rounded-md bg-background/95 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-tierra-deep">
                {a.categoria}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <span className="flex items-center gap-2 text-xs text-muted">
                {a.fechaLegible}
                <span className="text-line">·</span>
                <Clock size={11} /> {a.lecturaMin} min de lectura
              </span>
              <h3 className="mt-2 font-serif text-xl font-bold leading-snug group-hover:text-rosa-deep">
                {a.titulo}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground/70">
                {a.resumen}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-rosa-deep">
                Leer artículo <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {filtrados.length === 0 && (
        <p className="mt-10 text-center text-muted">
          No hay artículos en esta categoría todavía.
        </p>
      )}
    </div>
  );
}
