import Link from "next/link";
import { ArrowRight, MessageCircleHeart } from "lucide-react";
import { getArticulos } from "@/lib/articulos";

export const metadata = {
  title: "Artículos de maternidad y crianza · Con Amor de Mamá Sur",
  description:
    "Sueño, lactancia, crianza respetuosa y desarrollo del bebé. Contenido cálido y basado en buenas prácticas para acompañar tu maternidad.",
};

export default function ArticulosPage() {
  const articulos = getArticulos();

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted">
          Aprende con nosotras
        </span>
        <h1 className="mt-3 font-serif text-4xl font-bold md:text-5xl">
          Artículos para acompañar tu maternidad
        </h1>
        <p className="mt-4 text-lg text-foreground/75">
          Contenido cálido sobre crianza, sueño, lactancia y desarrollo. Y si te queda
          una duda, nuestra{" "}
          <Link href="/asistente" className="font-semibold text-rosa-deep underline underline-offset-2">
            asistente
          </Link>{" "}
          la responde con base en estos artículos.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articulos.map((a) => (
          <Link
            key={a.slug}
            href={`/articulos/${a.slug}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-line bg-background transition-colors hover:border-tierra"
          >
            <div className="h-1 w-full" style={{ background: a.color }} />
            <div className="flex flex-1 flex-col p-6">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">
                {a.categoria}
              </span>
              <h2 className="mt-2 font-serif text-xl font-bold leading-snug group-hover:text-rosa-deep">
                {a.titulo}
              </h2>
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
  );
}
