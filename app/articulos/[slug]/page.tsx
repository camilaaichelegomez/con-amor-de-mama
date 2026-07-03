import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircleHeart } from "lucide-react";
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
        <span className="text-xs font-semibold uppercase tracking-widest text-muted">
          {articulo.categoria}
        </span>
        <h1 className="mt-2 font-serif text-3xl font-bold leading-tight md:text-4xl">
          {articulo.titulo}
        </h1>
        <p className="mt-3 text-lg text-foreground/70">{articulo.resumen}</p>
      </div>

      <div
        className="prose-cadm mt-8"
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
    </article>
  );
}
