import Link from "next/link";
import TonosSection from "@/components/TonosSection";
import {
  Check,
  ShieldCheck,
  Brain,
  Baby,
  Sparkles,
  Star,
  Truck,
  MessageCircle,
  Wrench,
  Weight,
  Tag,
  CalendarHeart,
} from "lucide-react";

export const metadata = {
  title: "Columpio Ergonómico para bebé · Con Amor de Mamá Sur",
  description:
    "Columpio ergonómico artesanal hecho a mano en el sur de Chile. Estimula el desarrollo de tu bebé desde los 6 meses. Diversión y desarrollo en un solo movimiento.",
};

const BENEFICIOS = [
  "Estimula el sistema vestibular y psicomotor de tu bebé.",
  "El balanceo calma, relaja y divierte.",
  "Sin base rígida: se adapta a la morfología de tu bebé.",
  "Sensación de volar con total seguridad.",
  "Completamente acolchado y seguro.",
  "Cosido a mano, pieza por pieza, en La Unión.",
];

const FICHA = [
  { icon: <CalendarHeart className="text-tierra-deep" />, t: "Edad", d: "Desde los 6 meses (o cuando se sientan solitos)." },
  { icon: <ShieldCheck className="text-menta-deep" />, t: "Seguridad", d: "Completamente acolchado y seguro." },
  { icon: <Wrench className="text-rosa-deep" />, t: "Instalación", d: "Incluye cuerdas resistentes de 4 metros c/u." },
  { icon: <Weight className="text-tierra-deep" />, t: "Peso", d: "Soporta hasta 25 kilos." },
];

const FAQ = [
  {
    q: "¿Desde qué edad puede usarlo mi bebé?",
    a: "Está pensado para usarse desde los 6 meses, o cuando tu bebé ya se sienta solito, y soporta hasta 25 kilos (¡también lo disfrutan los más grandes!). Siempre con supervisión. Si tu bebé tiene alguna condición de salud, consulta antes con tu pediatra.",
  },
  {
    q: "¿Es seguro? ¿Cómo se instala?",
    a: "Sí, es completamente acolchado y seguro. Incluye cuerdas resistentes de 4 metros cada una para instalarlo con firmeza. Soporta hasta 25 kilos.",
  },
  {
    q: "¿Puede dormir toda la noche en el columpio?",
    a: "El columpio es ideal para la calma, el juego y el descanso supervisado durante el día. Para el sueño nocturno prolongado, lo recomendado sigue siendo una superficie firme y plana como la cuna.",
  },
  {
    q: "¿Hacen envíos? ¿Cuánto cuesta?",
    a: "Hacemos entregas en La Unión y enviamos a todo Chile con envío GRATIS. Escríbenos por WhatsApp o Instagram y coordinamos el despacho hasta tu casa.",
  },
];

export default function ProductoPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      {/* ── Top: imagen + compra ── */}
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/fotos/IMG_20240724_102350_802.jpg"
            alt="Columpio ergonómico Con Amor de Mamá Sur"
            className="aspect-square w-full rounded-3xl object-cover ring-1 ring-line"
          />
          <div className="mt-4 grid grid-cols-4 gap-3">
            {[
              "/fotos/IMG_20240724_102350_840.jpg",
              "/fotos/IMG_20240724_102350_897.jpg",
              "/fotos/IMG_20240724_102350_696.jpg",
              "/fotos/IMG_20240724_102350_802.jpg",
            ].map((src, i) => (
              <div key={i} className="overflow-hidden rounded-2xl ring-1 ring-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`Vista ${i + 1} del columpio`}
                  className="aspect-square w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 text-sm text-tierra-deep">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={15} fill="currentColor" />
              ))}
            </div>
            <span className="font-semibold">4.9</span>
            <span className="text-muted">· +200 mamás felices</span>
          </div>

          <h1 className="mt-3 font-serif text-4xl font-bold leading-tight">
            Columpio Ergonómico
          </h1>
          <p className="mt-2 text-lg font-semibold text-tierra-deep">
            Diversión y desarrollo en un solo movimiento.
          </p>
          <p className="mt-3 text-lg text-foreground/75">
            Un columpio que divierte y estimula a tu bebé mientras se mece. Sin base
            rígida, se adapta a su cuerpecito — hecho a mano con amor en el sur de Chile.
          </p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-serif text-4xl font-bold text-rosa-deep">$36.990</span>
            <span className="rounded-full bg-menta/40 px-3 py-1 text-sm font-semibold text-menta-deep">
              🚚 Envío GRATIS
            </span>
          </div>

          <ul className="mt-6 space-y-2.5">
            {BENEFICIOS.slice(0, 4).map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-foreground/80">
                <Check size={18} className="mt-0.5 shrink-0 text-menta-deep" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="https://wa.me/56937661841?text=Hola!%20Quiero%20info%20del%20columpio%20ergon%C3%B3mico"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-rosa-deep px-7 py-4 font-semibold text-white transition-transform hover:scale-[1.02]"
            >
              <MessageCircle size={19} /> Comprar por WhatsApp
            </a>
            <a
              href="https://instagram.com/conamordemama_sur"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-7 py-4 font-semibold ring-1 ring-line transition-colors hover:bg-beige-soft"
            >
              Escribir por Instagram
            </a>
          </div>

          <div className="mt-6 flex items-center gap-2 text-sm text-muted">
            <Truck size={16} /> Entregas en La Unión · Envíos GRATIS a todo Chile
          </div>
        </div>
      </div>

      {/* ── Beneficios ── */}
      <section id="beneficios" className="mt-20">
        <h2 className="text-center font-serif text-3xl font-bold">
          Diversión que hace bien
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: <Brain className="text-tierra-deep" />, t: "Desarrollo", d: "Estimula el sistema vestibular y psicomotor." },
            { icon: <Sparkles className="text-menta-deep" />, t: "Relax", d: "El balanceo calma, relaja y divierte." },
            { icon: <Baby className="text-rosa-deep" />, t: "Ergonómico", d: "Sin base rígida, se adapta a la morfología de tu bebé." },
            { icon: <Star className="text-tierra-deep" />, t: "Experiencia única", d: "Sensación de volar con total seguridad." },
          ].map((b) => (
            <div key={b.t} className="rounded-2xl border border-line bg-white/70 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-beige-soft">
                {b.icon}
              </div>
              <h3 className="mt-4 text-lg font-bold">{b.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/70">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Ficha técnica ── */}
      <section className="mt-16">
        <h2 className="text-center font-serif text-3xl font-bold">Ficha técnica</h2>
        <div className="mx-auto mt-8 grid max-w-4xl gap-5 sm:grid-cols-2">
          {FICHA.map((f) => (
            <div key={f.t} className="flex items-start gap-4 rounded-2xl border border-line bg-white/70 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-beige-soft">
                {f.icon}
              </div>
              <div>
                <h3 className="text-lg font-bold">{f.t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-foreground/70">{f.d}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-5 flex max-w-4xl flex-wrap items-center justify-center gap-4 rounded-2xl bg-gradient-to-r from-rosa/25 via-cream to-menta/25 px-6 py-5 text-center ring-1 ring-line">
          <span className="inline-flex items-center gap-2 font-bold text-rosa-deep">
            <Tag size={18} /> Precio: $36.990
          </span>
          <span className="text-muted">·</span>
          <span className="inline-flex items-center gap-2 font-semibold text-menta-deep">
            <Truck size={18} /> Entregas en La Unión + Envíos GRATIS
          </span>
        </div>
      </section>

      {/* ── Tonos / diseños ── */}
      <TonosSection />

      {/* ── FAQ ── */}
      <section id="faq" className="mt-20">
        <h2 className="text-center font-serif text-3xl font-bold">
          Preguntas frecuentes
        </h2>
        <div className="mx-auto mt-8 max-w-2xl divide-y divide-line rounded-2xl border border-line bg-white/70">
          {FAQ.map((f) => (
            <details key={f.q} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                {f.q}
                <span className="text-rosa-deep transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-foreground/75">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          ¿Otra duda?{" "}
          <Link href="/asistente" className="font-semibold text-rosa-deep underline">
            Pregúntale a nuestra asistente
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
