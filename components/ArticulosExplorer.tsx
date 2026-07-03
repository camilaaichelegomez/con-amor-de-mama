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
      <div className="flex flex-wrap gap-2.5">
        <button
          onClick={() => setActiva(null)}
          className={`min-h-[44px] rounded-full px-5 py-2 text-[13px] font-extrabold uppercase tracking-[0.08em] transition-colors ${
            activa === null
              ? "border-[3px] border-foreground bg-pink text-white shadow-sticker"
              : "border-2 border-line bg-surface text-foreground/75 hover:border-pink"
          }`}
        >
          Todos
        </button>
        {categorias.map((c) => (
          <button
            key={c}
            onClick={() => setActiva(c === activa ? null : c)}
            className={`min-h-[44px] rounded-full px-5 py-2 text-[13px] font-extrabold uppercase tracking-[0.08em] transition-colors ${
              activa === c
                ? "border-[3px] border-foreground bg-pink text-white shadow-sticker"
                : "border-2 border-line bg-surface text-foreground/75 hover:border-pink"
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
          className="group mt-10 grid gap-0 overflow-hidden rounded-lg bg-surface shadow-soft transition-transform hover:-translate-y-1 md:grid-cols-2"
        >
          <div className="relative overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={destacado.imagen}
              alt={destacado.titulo}
              className="h-64 w-full object-cover md:h-full"
            />
            <span className="badge badge-butter absolute left-4 top-4">
              {destacado.categoria}
            </span>
          </div>
          <div className="flex flex-col justify-center p-7 md:p-10">
            <span className="flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-[0.08em] text-muted">
              {destacado.fechaLegible}
              <span className="text-line">·</span>
              <Clock size={12} /> {destacado.lecturaMin} min
            </span>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-snug group-hover:text-pink-dark">
              {destacado.titulo}
            </h2>
            <p className="mt-3 leading-relaxed text-foreground/75">{destacado.resumen}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-pink-dark">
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
            className="group flex flex-col overflow-hidden rounded-lg bg-surface shadow-soft transition-transform hover:-translate-y-1"
          >
            <div className="relative overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={a.imagen}
                alt={a.titulo}
                className="h-44 w-full object-cover"
              />
              <span className="badge badge-sky absolute left-3 top-3">
                {a.categoria}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <span className="flex items-center gap-2 text-xs font-bold text-muted">
                {a.fechaLegible}
                <span className="text-line">·</span>
                <Clock size={11} /> {a.lecturaMin} min de lectura
              </span>
              <h3 className="mt-2 font-display text-[22px] leading-snug group-hover:text-pink-dark">
                {a.titulo}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground/70">
                {a.resumen}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-pink-dark">
                Leer artículo <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {filtrados.length === 0 && (
        <p className="mt-10 text-center font-semibold text-muted">
          No hay artículos en esta categoría todavía. Mira todos los artículos con el
          filtro “Todos”.
        </p>
      )}
    </div>
  );
}
