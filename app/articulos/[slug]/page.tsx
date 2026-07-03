import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { getArticulo, getArticulos } from "@/lib/articulos";
import { Sparkle } from "@/components/decor";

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
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-extrabold text-muted transition-colors hover:text-pink-dark"
      >
        <ArrowLeft size={16} /> Volver a artículos
      </Link>

      <div className="sticker-card mt-6 overflow-hidden p-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={articulo.imagen}
          alt={articulo.titulo}
          className="h-60 w-full rounded-[20px] object-cover md:h-80"
        />
      </div>

      <div className="mt-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="badge badge-sky">{articulo.categoria}</span>
          <span className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-muted">
            {articulo.fechaLegible}
          </span>
          <span className="inline-flex items-center gap-1 text-[13px] font-bold text-muted">
            <Clock size={12} /> {articulo.lecturaMin} min de lectura
          </span>
        </div>
        <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.15] md:text-4xl">
          {articulo.titulo}
        </h1>
        <p className="mt-3 text-lg font-semibold text-foreground/75">
          {articulo.resumen}
        </p>
      </div>

      <div
        className="prose-cadm mt-8 border-t-2 border-line pt-8"
        dangerouslySetInnerHTML={{ __html: articulo.html }}
      />

      {/* CTA asistente */}
      <div className="bg-gradient-cta relative mt-14 overflow-hidden rounded-lg p-8 text-center">
        <Sparkle size={16} className="absolute left-[8%] top-5 text-white/70" />
        <h2 className="font-display text-xl font-semibold text-white">
          ¿Te quedó alguna duda?
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm font-semibold text-white/90">
          Nuestra asistente conoce este y todos los artículos. Pregúntale lo que
          necesites.
        </p>
        <Link href="/asistente" className="btn-secondary btn-sm mt-5">
          Preguntar a la asistente
        </Link>
      </div>

      {/* Relacionados */}
      {relacionados.length > 0 && (
        <section className="mt-14 border-t-2 border-line pt-10">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold">Sigue leyendo</h2>
            <Link
              href="/articulos"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-pink-dark transition-all hover:gap-2.5"
            >
              Ver todos <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {relacionados.map((a) => (
              <Link
                key={a.slug}
                href={`/articulos/${a.slug}`}
                className="group flex flex-col overflow-hidden rounded-lg bg-surface shadow-soft transition-transform hover:-translate-y-1"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.imagen}
                  alt={a.titulo}
                  className="h-28 w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-muted">
                    {a.categoria}
                  </span>
                  <h3 className="mt-1.5 font-display text-base leading-snug group-hover:text-pink-dark">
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
