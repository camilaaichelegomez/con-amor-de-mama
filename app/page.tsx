import Link from "next/link";
import { cargarCatalogo, precioColumpios } from "@/lib/catalogo-servidor";
import { DESPACHO_NACIONAL, formatoCLP, PRECIO_COLUMPIO, PRODUCTO } from "@/lib/producto";
import { ArrowRight } from "lucide-react";
import { getArticulos } from "@/lib/articulos";
import { Sparkle, Cloud, Daisy } from "@/components/decor";
import IlustracionArticulo from "@/components/IlustracionArticulo";

export const dynamic = "force-dynamic";

export default async function Home() {
  const catalogo=await cargarCatalogo();
  const precio=precioColumpios(catalogo,PRECIO_COLUMPIO);
  const promocionActiva = catalogo?.promocionActiva ?? true;
  const mensajePromocional = catalogo?.mensajePromocional ?? "¡Esta Navidad, regala momentos de felicidad! Descubre nuestros columpios infantiles hechos a mano";
  const [destacado, ...resto] = getArticulos();
  const secundarios = resto.slice(0, 2);

  return (
    <div>
      {promocionActiva && <div className="bg-pink-dark px-5 py-3 text-center text-sm font-extrabold text-white">{mensajePromocional}</div>}
      {/* ── HERO ── */}
      <section className="bg-gradient-hero relative overflow-hidden">
        <Cloud width={120} className="absolute left-[4%] top-10 text-white/70" />
        <Cloud width={90} className="absolute right-[8%] top-24 text-white/60" />
        <Sparkle size={24} className="float-anim absolute left-[12%] top-[60%] text-butter" />
        <Sparkle size={16} className="float-anim-delay absolute right-[30%] top-14 text-pink-dark" />

        <div className="relative mx-auto max-w-6xl px-5 py-16 md:py-24">
          <div className="grid items-center gap-10 md:grid-cols-[1fr_440px]">
            <div>
              <span className="badge badge-butter">
                <Sparkle size={13} /> Hecho a mano en el sur de Chile
              </span>

              <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.1] md:text-[3.5rem]">
                Columpios que{" "}
                <span className="text-pink-dark">abrazan</span> a tu bebé
              </h1>

              <p className="mt-5 max-w-md text-lg font-semibold text-foreground/80">
                {PRODUCTO.materiales} {PRODUCTO.edad}
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
                <Link href="/producto" className="btn-primary w-full sm:w-auto">
                  Ver columpios
                </Link>
                <a
                  href="https://wa.me/56937661841?text=Hola!%20Quiero%20info%20del%20columpio%20ergon%C3%B3mico"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary w-full sm:w-auto"
                >
                  Escríbenos por WhatsApp
                </a>
              </div>

              <p className="mt-7 text-sm font-bold text-foreground/70">
                Más de{" "}
                <a
                  href="https://instagram.com/conamordemama_sur"
                  className="text-pink-dark underline underline-offset-2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  15.000 mamás nos siguen
                </a>{" "}
                en Instagram
              </p>
            </div>

            <div className="relative">
              <div className="sticker-card rotate-[1.5deg] overflow-hidden p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/fotos/IMG_20240724_102350_696.jpg"
                  alt="Bebé disfrutando el columpio ergonómico Con Amor de Mamá Sur"
                  className="h-[320px] w-full rounded-[20px] object-cover sm:h-[420px] md:h-[480px]"
                />
              </div>
              <div className="sticker-card absolute -bottom-5 -left-4 rotate-[-2deg] px-5 py-2.5">
                <p className="font-display text-[28px] font-semibold text-pink-dark">
                  Desde {formatoCLP(precio)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SELLOS ── */}
      <section className="border-b-2 border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-3 px-5 py-6">
          <span className="badge badge-butter">
            <Sparkle size={13} /> Hecho a mano
          </span>
          <span className="badge badge-mint">Despacho nacional {formatoCLP(catalogo?.despacho ?? DESPACHO_NACIONAL)}</span>
          <span className="badge badge-sky">Entrega gratis en La Unión</span>
        </div>
      </section>

      {/* ── FOTOS REALES ── */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <span className="eyebrow">
          <Sparkle size={13} /> Fotos reales
        </span>
        <h2 className="mt-4 font-display text-3xl font-semibold md:text-4xl">
          Lo que ven las mamás
        </h2>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { src: "/fotos/IMG_20240724_102350_840.jpg", alt: "Bebé sonriendo sentado en su columpio ergonómico" },
            { src: "/fotos/IMG_20240724_102350_897.jpg", alt: "Columpio ergonómico artesanal colgado, con bebé jugando" },
            { src: "/fotos/IMG_20240724_102350_696.jpg", alt: "Bebé meciéndose feliz en el columpio de tela" },
            { src: "/fotos/IMG_20240724_102350_802.jpg", alt: "Detalle del columpio ergonómico cosido a mano" },
          ].map((f, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={f.src}
              alt={f.alt}
              className={`w-full rounded-[20px] object-cover ${
                i === 0 || i === 3 ? "aspect-[3/4]" : "aspect-square"
              } ${i % 2 === 0 ? "rotate-[-1deg]" : "rotate-[1deg]"}`}
            />
          ))}
        </div>

        <div className="mt-9">
          <Link href="/producto" className="btn-secondary btn-sm">
            Ver todos los diseños <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ── HISTORIA ── */}
      <section className="relative overflow-hidden bg-sky-light py-20">
        <Daisy size={56} className="absolute -left-4 top-10 text-pink-light" />
        <Sparkle size={18} className="absolute right-[10%] top-12 text-sky" />
        <div className="relative mx-auto max-w-5xl px-5">
          <div className="grid items-center gap-12 md:grid-cols-2">
            <div className="sticker-card rotate-[-1.5deg] overflow-hidden p-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/fotos/IMG_20240724_102350_802.jpg"
                alt="Columpio ergonómico hecho a mano en La Unión"
                className="h-72 w-full rounded-[20px] object-cover md:h-96"
              />
            </div>
            <div>
              <span className="eyebrow bg-surface">
                <Sparkle size={13} /> Nuestra historia
              </span>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-snug md:text-4xl">
                Hecho con las manos, pensado con el corazón
              </h2>
              <p className="mt-4 leading-relaxed text-foreground/80">
                Cada columpio lo confecciono yo misma, aquí en La Unión: corto
                y lijo la madera, y coso cada tela a mano. El emprendimiento
                nació por mi sobrino, viendo cómo la calma del balanceo lo
                transformaba. Hoy hago columpios para miles de bebés en todo
                Chile, con el mismo cuidado de siempre.
              </p>
              <Link href="/producto" className="btn-primary mt-7">
                Conocer el columpio
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── ARTÍCULOS ── */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="eyebrow">
              <Sparkle size={13} /> Para acompañarte
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold md:text-4xl">
              Artículos de crianza
            </h2>
          </div>
          <Link
            href="/articulos"
            className="inline-flex items-center gap-2 text-sm font-extrabold text-pink-dark transition-all hover:gap-3"
          >
            Ver todos <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-9 grid gap-6 md:grid-cols-2">
          {destacado && (
            <Link
              href={`/articulos/${destacado.slug}`}
              className="group flex flex-col overflow-hidden rounded-lg bg-surface shadow-soft transition-transform hover:-translate-y-1 md:row-span-2"
            >
              <IlustracionArticulo
                categoria={destacado.categoria}
                className="h-56 w-full md:h-72"
              />
              <div className="flex flex-1 flex-col p-6">
                <span className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-muted">
                  {destacado.categoria} · {destacado.lecturaMin} min de lectura
                </span>
                <h3 className="mt-2 font-display text-[22px] leading-snug group-hover:text-pink-dark">
                  {destacado.titulo}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground/70">
                  {destacado.resumen}
                </p>
                <span className="mt-4 text-sm font-extrabold text-pink-dark">
                  Leer artículo →
                </span>
              </div>
            </Link>
          )}

          <div className="flex flex-col gap-6">
            {secundarios.map((a) => (
              <Link
                key={a.slug}
                href={`/articulos/${a.slug}`}
                className="group flex gap-4 rounded-lg bg-surface p-4 shadow-soft transition-transform hover:-translate-y-1"
              >
                <IlustracionArticulo
                  categoria={a.categoria}
                  className="h-24 w-24 shrink-0 rounded-md"
                />
                <div className="flex flex-1 flex-col justify-center">
                  <span className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-muted">
                    {a.categoria}
                  </span>
                  <h3 className="mt-1 font-display text-lg leading-snug group-hover:text-pink-dark">
                    {a.titulo}
                  </h3>
                  <span className="mt-1 text-xs font-extrabold text-pink-dark">
                    Leer artículo →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ASISTENTE ── */}
      <section className="bg-gradient-cta relative overflow-hidden py-20">
        <Sparkle size={22} className="float-anim absolute left-[8%] top-10 text-white/80" />
        <Sparkle size={15} className="float-anim-delay absolute right-[12%] bottom-10 text-white/70" />
        <div className="relative mx-auto max-w-3xl px-5 text-center">
          <h2 className="font-display text-3xl font-semibold text-white md:text-4xl">
            ¿Tienes una duda de crianza?
          </h2>
          <p className="mx-auto mt-3 max-w-lg font-semibold text-white/90">
            Nuestra asistente está entrenada con más de 2.000 estudios
            científicos de maternidad y crianza para responderte con cariño,
            cuando lo necesites.
          </p>
          <Link href="/asistente" className="btn-secondary mt-8">
            Preguntar a la asistente <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
