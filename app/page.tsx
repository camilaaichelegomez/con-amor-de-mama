import Link from "next/link";
import { ArrowRight, MessageCircleHeart } from "lucide-react";
import { getArticulos } from "@/lib/articulos";

export default function Home() {
  const [destacado, ...resto] = getArticulos();
  const secundarios = resto.slice(0, 2);

  return (
    <div>
      {/* ── HERO ── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_420px] lg:grid-cols-[1fr_480px]">

            <div>
              <span className="inline-block rounded bg-rosa px-3 py-1 text-xs font-semibold uppercase tracking-widest text-rosa-deep">
                Hecho a mano en La Unión, sur de Chile
              </span>

              <h1 className="mt-5 font-serif text-5xl font-bold leading-[1.08] text-foreground md:text-6xl lg:text-7xl">
                El columpio que<br />
                <span className="italic text-rosa-deep">tu bebé va a amar.</span>
              </h1>

              <p className="mt-6 max-w-md text-lg leading-relaxed text-foreground/70">
                Columpios ergonómicos cosidos a mano, pieza por pieza. Sin base rígida,
                pensados para el cuerpecito de tu bebé y para la calma de toda la familia.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="https://wa.me/56937661841?text=Hola!%20Quiero%20info%20del%20columpio%20ergon%C3%B3mico"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-rosa-deep px-7 py-3.5 font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Pedir por WhatsApp
                </a>
                <Link
                  href="/producto"
                  className="inline-flex items-center gap-2 rounded-md border border-line bg-background px-7 py-3.5 font-semibold text-foreground transition-colors hover:border-tierra"
                >
                  Ver el columpio <ArrowRight size={16} />
                </Link>
              </div>

              <p className="mt-6 text-sm text-muted">
                Más de{" "}
                <a
                  href="https://instagram.com/conamordemama_sur"
                  className="font-semibold text-tierra-deep underline underline-offset-2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  15.000 mamás nos siguen
                </a>{" "}
                en Instagram · Envío GRATIS a todo Chile
              </p>
            </div>

            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/fotos/IMG_20240724_102350_696.jpg"
                alt="Bebé disfrutando el columpio ergonómico Con Amor de Mamá Sur"
                className="h-[480px] w-full rounded-2xl object-cover md:h-[540px]"
              />
              <div className="absolute -bottom-4 -left-4 rounded-xl border border-line bg-background px-5 py-3 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Precio</p>
                <p className="font-serif text-2xl font-bold text-rosa-deep">$36.990</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SELLOS ── */}
      <section className="border-y border-line bg-background">
        <div className="mx-auto max-w-6xl px-5 py-5">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm font-semibold text-muted">
            <span>🧵 Cosido a mano</span>
            <span className="hidden text-line sm:block">·</span>
            <span>Desde los 6 meses hasta 25 kg</span>
            <span className="hidden text-line sm:block">·</span>
            <span>🚚 Envío GRATIS a todo Chile</span>
            <span className="hidden text-line sm:block">·</span>
            <span>12 diseños disponibles</span>
          </div>
        </div>
      </section>

      {/* ── FOTOS REALES ── */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted">
            Fotos reales
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold">Lo que ven las mamás</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { src: "/fotos/IMG_20240724_102350_840.jpg", alt: "Bebé en columpio 1" },
            { src: "/fotos/IMG_20240724_102350_897.jpg", alt: "Bebé en columpio 2" },
            { src: "/fotos/IMG_20240724_102350_696.jpg", alt: "Bebé en columpio 3" },
            { src: "/fotos/IMG_20240724_102350_802.jpg", alt: "Bebé en columpio 4" },
          ].map((f, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={f.src}
              alt={f.alt}
              className={`w-full rounded-xl object-cover ${i === 0 || i === 3 ? "aspect-[3/4]" : "aspect-square"}`}
            />
          ))}
        </div>
        <div className="mt-8">
          <Link
            href="/producto"
            className="inline-flex items-center gap-2 font-semibold text-rosa-deep transition-all hover:gap-3"
          >
            Ver todos los diseños <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ── HISTORIA ── */}
      <section className="bg-cream py-16">
        <div className="mx-auto max-w-5xl px-5">
          <div className="grid items-center gap-10 md:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/fotos/IMG_20240724_102350_802.jpg"
              alt="Columpio ergonómico hecho a mano"
              className="h-72 w-full rounded-2xl object-cover md:h-96"
            />
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">
                Nuestra historia
              </span>
              <h2 className="mt-3 font-serif text-3xl font-bold leading-snug md:text-4xl">
                Hecho con las manos,<br />
                <span className="italic">pensado con el corazón.</span>
              </h2>
              <p className="mt-4 leading-relaxed text-foreground/70">
                Cada columpio lo coso yo misma, aquí en La Unión. Empecé haciéndolos para mi propia
                hija y vi cómo la calma del balanceo la transformaba. Hoy los hago para miles de bebés
                en todo Chile, con el mismo cuidado de siempre.
              </p>
              <p className="mt-3 leading-relaxed text-foreground/70">
                Sin base rígida, completamente acolchado, en 12 diseños — para que tu bebé se meza
                seguro y tú puedas respirar tranquila.
              </p>
              <Link
                href="/producto"
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-foreground px-6 py-3 font-semibold text-white transition-opacity hover:opacity-80"
              >
                Conocer el columpio <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── ARTÍCULOS ── */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">
              Para acompañarte
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold md:text-4xl">
              Artículos de crianza
            </h2>
          </div>
          <Link
            href="/articulos"
            className="inline-flex items-center gap-2 text-sm font-semibold text-rosa-deep transition-all hover:gap-3"
          >
            Ver todos <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {destacado && (
            <Link
              href={`/articulos/${destacado.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-line bg-background transition-colors hover:border-tierra md:row-span-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={destacado.imagen}
                alt={destacado.titulo}
                className="h-56 w-full object-cover md:h-72"
              />
              <div className="flex flex-1 flex-col p-6">
                <span className="text-xs font-semibold uppercase tracking-widest text-muted">
                  {destacado.categoria} · {destacado.lecturaMin} min de lectura
                </span>
                <h3 className="mt-2 font-serif text-2xl font-bold leading-snug group-hover:text-rosa-deep">
                  {destacado.titulo}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground/60">
                  {destacado.resumen}
                </p>
                <span className="mt-4 text-sm font-semibold text-rosa-deep">
                  Leer →
                </span>
              </div>
            </Link>
          )}

          <div className="flex flex-col gap-6">
            {secundarios.map((a) => (
              <Link
                key={a.slug}
                href={`/articulos/${a.slug}`}
                className="group flex gap-4 overflow-hidden rounded-xl border border-line bg-background p-4 transition-colors hover:border-tierra"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.imagen}
                  alt={a.titulo}
                  className="h-24 w-24 shrink-0 rounded-lg object-cover"
                />
                <div className="flex flex-1 flex-col justify-center">
                  <span className="text-xs font-semibold uppercase tracking-widest text-muted">
                    {a.categoria}
                  </span>
                  <h3 className="mt-1 font-serif text-base font-bold leading-snug group-hover:text-rosa-deep">
                    {a.titulo}
                  </h3>
                  <span className="mt-1 text-xs font-semibold text-rosa-deep">
                    Leer →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ASISTENTE ── */}
      <section className="bg-foreground py-16 text-white">
        <div className="mx-auto max-w-3xl px-5 text-center">
          <MessageCircleHeart className="mx-auto text-rosa" size={30} />
          <h2 className="mt-4 font-serif text-3xl font-bold md:text-4xl">
            ¿Tienes una duda de crianza?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-white/70">
            Nuestra asistente está entrenada con más de 2.000 estudios científicos de maternidad
            y crianza para responderte con cariño, cuando lo necesites.
          </p>
          <Link
            href="/asistente"
            className="mt-7 inline-flex items-center gap-2 rounded-md bg-rosa-deep px-8 py-4 font-bold text-white transition-opacity hover:opacity-90"
          >
            Hablar con la asistente <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
