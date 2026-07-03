import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getArticulos } from "@/lib/articulos";
import ArticulosExplorer from "@/components/ArticulosExplorer";
import { Sparkle, Cloud } from "@/components/decor";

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
      <section className="bg-gradient-hero relative overflow-hidden">
        <Cloud width={100} className="absolute right-[6%] top-8 text-white/60" />
        <Sparkle size={18} className="float-anim absolute left-[8%] bottom-8 text-butter" />
        <div className="relative mx-auto max-w-6xl px-5 py-16">
          <span className="badge badge-butter">
            <Sparkle size={13} /> Un espacio para mamás como tú
          </span>
          <h1 className="mt-5 max-w-2xl font-display text-4xl font-semibold leading-[1.1] md:text-[3.5rem]">
            Artículos para acompañar{" "}
            <span className="text-pink-dark">tu maternidad</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg font-semibold text-foreground/80">
            Sueño, lactancia, crianza respetuosa y desarrollo — contenido cálido
            para leer en un rato de calma.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 py-14">
        <ArticulosExplorer articulos={articulos} />

        {/* ── CTA asistente ── */}
        <div className="bg-gradient-cta relative mt-20 overflow-hidden rounded-lg p-10 text-center">
          <Sparkle size={18} className="absolute left-[8%] top-6 text-white/70" />
          <Sparkle size={14} className="absolute bottom-6 right-[10%] text-white/60" />
          <h2 className="font-display text-2xl font-semibold text-white md:text-3xl">
            ¿Buscas una respuesta rápida?
          </h2>
          <p className="mx-auto mt-3 max-w-md font-semibold text-white/90">
            Pregúntale a nuestra asistente de crianza. Lee estos artículos por ti
            y te responde al instante.
          </p>
          <Link href="/asistente" className="btn-secondary mt-6">
            Preguntar a la asistente <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}
