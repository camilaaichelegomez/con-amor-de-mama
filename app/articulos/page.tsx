import Link from "next/link";
import { ArrowRight, MessageCircleHeart } from "lucide-react";
import { getArticulos } from "@/lib/articulos";
import ArticulosExplorer from "@/components/ArticulosExplorer";

export const metadata = {
  title: "Artículos de maternidad y crianza · Con Amor de Mamá Sur",
  description:
    "Sueño, lactancia, crianza respetuosa y desarrollo del bebé. Contenido cálido y basado en buenas prácticas para acompañar tu maternidad.",
};

export default function ArticulosPage() {
  const articulos = getArticulos();

  return (
    <div>
      {/* ── Encabezado ── */}
      <section className="border-b border-line bg-cream">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted">
            Un espacio para mamás como tú
          </span>
          <h1 className="mt-3 max-w-2xl font-serif text-4xl font-bold md:text-5xl">
            Artículos para acompañar<br />
            <span className="italic text-rosa-deep">tu maternidad.</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-foreground/75">
            Sueño, lactancia, crianza respetuosa y desarrollo — contenido cálido y
            basado en buenas prácticas, escrito para leer en un rato de calma.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 py-12">
        <ArticulosExplorer articulos={articulos} />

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
