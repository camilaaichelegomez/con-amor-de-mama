import Descargas from "./Descargas";
import Image from "next/image";
import { BookOpen, Sparkle } from "lucide-react";
import { cargarLibros } from "@/lib/libros";
import { formatoCLP } from "@/lib/producto";
import LibroCompra from "@/components/LibroCompra";

export const dynamic = "force-dynamic";

function esInfantil(libro: { categoria: string; publico_recomendado: string }) {
  return /infan|niñ|bebé|primera infancia|juvenil|cuento/i.test(
    `${libro.categoria} ${libro.publico_recomendado}`,
  );
}

export default async function LibrosPage() {
  const libros = await cargarLibros();
  const infantiles = libros.filter(esInfantil);
  const adultos = libros.filter((libro) => !esInfantil(libro));
  const grupo = (titulo: string, descripcion: string, items: typeof libros) => (
    <section className="mt-12">
      <div className="mb-6">
        <p className="eyebrow">
          <Sparkle size={13} /> {titulo}
        </p>
        <p className="mt-3 max-w-2xl text-foreground/75">{descripcion}</p>
      </div>
      {items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((libro) => (
            <article key={libro.id} className="sticker-card overflow-hidden">
              <div className="flex min-h-56 items-center justify-center bg-surface p-4">
                {libro.portada ? (
                  <img
                    src={libro.portada}
                    alt={`Portada de ${libro.nombre}`}
                    className="max-h-64 w-full object-contain"
                  />
                ) : (
                  <BookOpen size={54} className="text-pink-dark" />
                )}
              </div>
              <div className="grid gap-2 p-5">
                <span className="text-xs font-extrabold uppercase tracking-[.08em] text-muted">
                  {libro.estado === "borrador"
                    ? "Próximo lanzamiento"
                    : libro.categoria}
                </span>
                <h2 className="font-display text-2xl leading-tight">
                  {libro.nombre}
                </h2>
                {libro.autor && (
                  <p className="text-sm font-semibold text-muted">
                    Por {libro.autor}
                  </p>
                )}
                <p className="text-sm leading-relaxed text-foreground/75">
                  {libro.descripcion}
                </p>
                {libro.publico_recomendado && (
                  <p className="text-sm">
                    <strong>Público:</strong> {libro.publico_recomendado}
                  </p>
                )}
                {libro.formato && (
                  <p className="text-sm">
                    <strong>Formato:</strong> {libro.formato}
                  </p>
                )}
                {libro.estado === "borrador" ? (
                  <p className="font-semibold text-muted">
                    Estamos preparando su publicación.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {libro.amazon_url && (
                      <a
                        href={libro.amazon_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary btn-sm"
                      >
                        Comprar en Amazon
                      </a>
                    )}
                    {libro.venta_directa &&
                      libro.precio !== null &&
                      libro.sku && (
                        <>
                          <LibroCompra sku={libro.sku} />
                          <span className="self-center text-sm font-bold">
                            {formatoCLP(libro.precio)}
                          </span>
                        </>
                      )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-line bg-surface p-5 text-muted">
          Aún no hay títulos publicados en esta colección.
        </p>
      )}
    </section>
  );

  return (
    <div>
      <section className="story-banner books">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <span className="badge badge-butter">
            <BookOpen size={13} /> Una rama del universo El Floema
          </span>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-semibold leading-[1.1] md:text-[3.5rem]">
            Libros para colorear y cuentos gratis
          </h1>
          <p className="mt-4 max-w-2xl text-lg font-semibold text-foreground/80">
            Tres libros para pintar y siete cuentos ilustrados para leer juntos.
          </p>
        </div>
        <Image
          unoptimized
          src="/identidad/hora-del-cuento.webp"
          width={1152}
          height={768}
          alt="Mamá e hijo comparten un cuento con su pajarito."
        />
      </section>
      <div className="mx-auto max-w-6xl px-5 py-10">
        <Descargas />
        {infantiles.length > 0 && grupo(
          "El bosque de los cuentos",
          "Historias y actividades para niñas, niños y familias.",
          infantiles,
        )}
        {adultos.length > 0 && grupo(
          "La biblioteca de El Floema",
          "Botánica, formulación, grimorios y ciencia para público adulto.",
          adultos,
        )}
      </div>
    </div>
  );
}
