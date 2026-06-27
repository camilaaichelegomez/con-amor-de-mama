import Link from "next/link";
import { Heart, Leaf, ShieldCheck, Sparkles, ArrowRight, MessageCircleHeart } from "lucide-react";
import { getArticulos } from "@/lib/articulos";

export default function Home() {
  const articulos = getArticulos().slice(0, 3);

  return (
    <div>
      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-beige-soft via-cream to-cream" />
        <div className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-rosa/25 blur-3xl" />
        <div className="absolute -left-20 top-40 -z-10 h-64 w-64 rounded-full bg-menta/25 blur-3xl" />

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-tierra-deep ring-1 ring-line">
              <Sparkles size={14} /> Hecho a mano en el sur de Chile
            </span>
            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.1] text-foreground md:text-6xl">
              Descanso suave para tu bebé,{" "}
              <span className="italic text-rosa-deep">tranquilidad</span> para ti.
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-foreground/75">
              Columpios ergonómicos artesanales que acompañan el sueño y la calma de tu
              bebé. Diseñados con respeto por su cuerpecito y por el vínculo contigo.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/producto"
                className="inline-flex items-center gap-2 rounded-full bg-rosa-deep px-7 py-3.5 font-semibold text-white shadow-sm transition-transform hover:scale-105"
              >
                Conocer el columpio <ArrowRight size={18} />
              </Link>
              <Link
                href="/asistente"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-foreground ring-1 ring-line transition-colors hover:bg-beige-soft"
              >
                <MessageCircleHeart size={18} className="text-menta-deep" /> Preguntar a la asistente
              </Link>
            </div>
            <p className="mt-5 text-sm text-muted">
              +15.000 mamás nos siguen en{" "}
              <a
                href="https://instagram.com/conamordemama_sur"
                className="font-semibold text-tierra-deep underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                @conamordemama_sur
              </a>
            </p>
          </div>

          {/* Tarjeta producto */}
          <div className="animate-fade-up [animation-delay:120ms]">
            <div className="relative mx-auto max-w-sm rounded-[2rem] bg-white p-3 shadow-xl ring-1 ring-line">
              <div className="flex aspect-[4/5] items-center justify-center rounded-[1.6rem] bg-gradient-to-br from-beige via-rosa/20 to-menta/25">
                <div className="text-center">
                  <div className="text-7xl">🍼</div>
                  <p className="mt-3 font-serif text-sm italic text-muted">
                    foto del columpio aquí
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between px-3 py-4">
                <div>
                  <p className="font-serif text-lg font-semibold">Columpio Ergonómico</p>
                  <p className="text-sm text-muted">Desde 6 meses · hasta 25 kg</p>
                </div>
                <span className="rounded-full bg-menta/40 px-3 py-1 text-sm font-semibold text-menta-deep">
                  ★ 4.9
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── BENEFICIOS ───────── */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            {
              icon: <ShieldCheck className="text-menta-deep" />,
              title: "Ergonómico y seguro",
              text: "Sujeción suave que respeta la postura natural de la columna del bebé.",
            },
            {
              icon: <Leaf className="text-tierra-deep" />,
              title: "Materiales naturales",
              text: "Telas de algodón y fibras nobles, sin químicos agresivos.",
            },
            {
              icon: <Heart className="text-rosa-deep" />,
              title: "Hecho con amor",
              text: "Cada columpio se cose a mano, pieza por pieza, en el sur de Chile.",
            },
          ].map((b) => (
            <div
              key={b.title}
              className="rounded-2xl border border-line bg-white/60 p-6 transition-shadow hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-beige-soft">
                {b.icon}
              </div>
              <h3 className="mt-4 text-lg font-semibold">{b.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/70">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── EDUCATIVO ───────── */}
      <section className="bg-beige-soft py-16">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-sm font-semibold uppercase tracking-wide text-tierra">
                Más que una tienda
              </span>
              <h2 className="mt-2 font-serif text-3xl font-semibold md:text-4xl">
                Acompañamos tu maternidad
              </h2>
              <p className="mt-3 max-w-xl text-foreground/75">
                Artículos sobre sueño, lactancia, crianza respetuosa y desarrollo del bebé.
                Y si tienes una duda puntual, nuestra asistente la responde por ti.
              </p>
            </div>
            <Link
              href="/articulos"
              className="inline-flex items-center gap-2 font-semibold text-rosa-deep transition-all hover:gap-3"
            >
              Ver todos los artículos <ArrowRight size={18} />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {articulos.map((a) => (
              <Link
                key={a.slug}
                href={`/articulos/${a.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg"
              >
                <div
                  className="flex h-36 items-center justify-center text-5xl"
                  style={{ background: a.color }}
                >
                  {a.emoji}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-tierra">
                    {a.categoria}
                  </span>
                  <h3 className="mt-2 font-serif text-lg font-semibold leading-snug group-hover:text-rosa-deep">
                    {a.titulo}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-foreground/70">{a.resumen}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-rosa-deep">
                    Leer <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── CTA ASISTENTE ───────── */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rosa/30 via-cream to-menta/30 p-8 text-center md:p-14">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/40 blur-2xl" />
          <MessageCircleHeart className="mx-auto text-rosa-deep" size={36} />
          <h2 className="mt-4 font-serif text-3xl font-semibold md:text-4xl">
            ¿Tienes una duda de crianza?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-foreground/75">
            Nuestra asistente está entrenada con artículos de maternidad y crianza para
            responderte con cariño, cuando lo necesites.
          </p>
          <Link
            href="/asistente"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 font-semibold text-white transition-transform hover:scale-105"
          >
            Hablar con la asistente <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
