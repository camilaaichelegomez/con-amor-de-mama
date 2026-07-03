import Link from "next/link";
import { ArrowRight, MessageCircleHeart } from "lucide-react";
import { getArticulos } from "@/lib/articulos";

export const metadata = {
  title: "Artículos de maternidad y crianza · Con Amor de Mamá Sur",
  description:
    "Sueño, lactancia, crianza respetuosa y desarrollo del bebé. Contenido cálido y basado en buenas prácticas para acompañar tu maternidad.",
};

export default function ArticulosPage() {
  const [destacado, ...resto] = getArticulos();
  const categorias = Array.from(new Set(getArticulos().map((a) => a.categoria)));

  return (
    <div>
      {/* ── Encabezado ── */}
      <section className="border-b border-line bg-cream">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted">
            Un espacio para mamás como tú
          </span>
          <h1 className="mt-3 max-w-2xl font-serif text-4xl font-bold md:text-5xl">
            Artículos para acompañar tu maternidad
          </h1>
          <p className="mt-4 max-w-xl text-lg text-foreground/75">
            Sueño, lactancia, crianza respetuosa y desarrollo — contenido cálido y
            basado en buenas prácticas, escrito para leer en un rato de calma.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {categorias.map((c) => (
              <span
                key={c}
                className="rounded-md border border-line bg-background px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-tierra-deep"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 py-14">
        {/* ── Destacado ── */}
        {destacado && (
          <Link
            href={`/articulos/${destacado.slug}`}
            className="group grid gap-6 overflow-hidden rounded-xl border border-line md:grid-cols-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={destacado.imagen}
              alt={destacado.titulo}
              className="h-64 w-full object-cover md:h-full"
            />
            <div className="flex flex-col justify-center p-7 md:p-10">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">
                Recién publicado · {destacado.categoria}
              </span>
              <h2 className="mt-3 font-serif text-3xl font-bold leading-snug group-hover:text-rosa-deep md:text-4xl">
                {destacado.titulo}
              </h2>
              <p className="mt-3 leading-relaxed text-foreground/70">
                {destacado.resumen}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-rosa-deep">
                Leer artículo <ArrowRight size={15} />
              </span>
            </div>
          </Link>
        )}

        {/* ── Grid ── */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resto.map((a) => (
            <Link
              key={a.slug}
              href={`/articulos/${a.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-line bg-background transition-colors hover:border-tierra"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={a.imagen}
                alt={a.titulo}
                className="h-44 w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-6">
                <span className="text-xs font-semibold uppercase tracking-widest text-muted">
                  {a.categoria}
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

        {/* ── CTA asistente ── */}
        <div className="mt-16 rounded-xl border border-line bg-cream p-10 text-center">
          <MessageCircleHeart className="mx-auto text-rosa-deep" size={30} />
          <h2 className="mt-4 font-serif text-2xl font-bold">¿Buscas una respuesta rápida?</h2>
          <p className="mx-auto mt-3 max-w-md text-foreground/75">
            Pregúntale a nuestra asistente de crianza. Lee estos artículos por ti y te
            responde al instante.
          </p>
          <Link
            href="/asistente"
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-rosa-deep px-6 py-3 font-semibold text-white transition-opacity hover:opacity-90"
          >
            Hablar con la asistente <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}
