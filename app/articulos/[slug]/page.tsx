import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, MessageCircleHeart } from "lucide-react";
import { getArticulo, getArticulos } from "@/lib/articulos";

export function generateStaticParams() {
  return getArticulos().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = getArticulo(slug);
  if (!a) return { title: "Artículo no encontrado" };
  return { title: `${a.titulo} · Con Amor de Mamá Sur`, description: a.resumen };
}

export default async function ArticuloPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const articulo = getArticulo(slug);
  if (!articulo) notFound();

  const relacionados = getArticulos()
    .filter((a) => a.slug !== articulo.slug)
    .sort((a, b) => {
      const pa = a.categoria === articulo.categoria ? 0 : 1;
      const pb = b.categoria === articulo.categoria ? 0 : 1;
      return pa - pb;
    })
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-3xl px-5 py-12">
      <Link
        href="/articulos"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-rosa-deep"
      >
        <ArrowLeft size={16} /> Volver a artículos
      </Link>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={articulo.imagen}
        alt={articulo.titulo}
        className="mt-6 h-64 w-full rounded-xl object-cover md:h-80"
      />

      <div className="mt-7">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-widest text-muted">
          <span className="text-tierra-deep">{articulo.categoria}</span>
          <span className="text-line">·</span>
          <span>{articulo.fechaLegible}</span>
          <span className="text-line">·</span>
          <span className="inline-flex items-center gap-1 normal-case tracking-normal">
            <Clock size={12} /> {articulo.lecturaMin} min de lectura
          </span>
        </div>
        <h1 className="mt-3 font-serif text-3xl font-bold leading-tight md:text-4xl">
          {articulo.titulo}
        </h1>
        <p className="mt-3 text-lg text-foreground/70">{articulo.resumen}</p>
      </div>

      <div
        className="prose-cadm mt-8 border-t border-line pt-8"
        dangerouslySetInnerHTML={{ __html: articulo.html }}
      />

      {/* CTA asistente */}
      <div className="mt-14 flex flex-col items-center gap-3 rounded-xl border border-line bg-cream p-8 text-center">
        <MessageCircleHeart className="text-rosa-deep" size={30} />
        <h2 className="font-serif text-xl font-bold">¿Te quedó alguna duda?</h2>
        <p className="max-w-md text-sm text-foreground/75">
          Nuestra asistente conoce este y todos los artículos. Pregúntale lo que necesites.
        </p>
        <Link
          href="/asistente"
          className="mt-1 inline-flex items-center gap-2 rounded-md bg-rosa-deep px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          Hablar con la asistente
        </Link>
      </div>

      {/* Relacionados */}
      {relacionados.length > 0 && (
        <section className="mt-14 border-t border-line pt-10">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold">Sigue leyendo</h2>
            <Link
              href="/articulos"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rosa-deep transition-all hover:gap-2.5"
            >
              Ver todos <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {relacionados.map((a) => (
              <Link
                key={a.slug}
                href={`/articulos/${a.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-line bg-background transition-colors hover:border-tierra"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.imagen}
                  alt={a.titulo}
                  className="h-28 w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-xs font-semibold uppercase tracking-widest text-muted">
                    {a.categoria}
                  </span>
                  <h3 className="mt-1.5 font-serif text-base font-bold leading-snug group-hover:text-rosa-deep">
                    {a.titulo}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
