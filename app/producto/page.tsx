import Link from "next/link";
import TonosSection from "@/components/TonosSection";
import { Check, MessageCircle } from "lucide-react";
import { Sparkle } from "@/components/decor";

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
  { t: "Edad", d: "Desde los 6 meses (cuando se sientan solitos), hasta los 25 kg." },
  { t: "Seguridad", d: "Completamente acolchado. Sin base rígida ni partes duras." },
  { t: "Instalación", d: "Incluye cuerdas resistentes de 4 metros c/u. Se instala en cualquier viga, travesaño o árbol." },
  { t: "Precio", d: "$36.990 · Envío gratis a todo Chile." },
];

const FAQ = [
  {
    q: "¿Desde qué edad puede usarlo mi bebé?",
    a: "Está pensado para usarse desde los 6 meses, o cuando tu bebé ya se sienta solito, y soporta hasta 25 kilos. Siempre con supervisión. Si tu bebé tiene alguna condición de salud, consulta antes con tu pediatra.",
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
    a: "Hacemos entregas en La Unión y enviamos a todo Chile con envío gratis. Escríbenos por WhatsApp o Instagram y coordinamos el despacho hasta tu casa.",
  },
];

export default function ProductoPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">

      {/* ── Imagen + compra ── */}
      <div className="grid gap-12 md:grid-cols-2">
        <div>
          <div className="sticker-card rotate-[-1deg] overflow-hidden p-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/fotos/IMG_20240724_102350_802.jpg"
              alt="Columpio ergonómico Con Amor de Mamá Sur"
              className="aspect-square w-full rounded-[20px] object-cover"
            />
          </div>
          <div className="mt-5 grid grid-cols-4 gap-3">
            {[
              { src: "/fotos/IMG_20240724_102350_840.jpg", alt: "Bebé sentado en el columpio ergonómico" },
              { src: "/fotos/IMG_20240724_102350_897.jpg", alt: "Columpio colgado visto de frente" },
              { src: "/fotos/IMG_20240724_102350_696.jpg", alt: "Bebé meciéndose en el columpio" },
              { src: "/fotos/IMG_20240724_102350_802.jpg", alt: "Detalle de costura del columpio" },
            ].map((f, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={f.src}
                alt={f.alt}
                className="aspect-square w-full rounded-md object-cover"
              />
            ))}
          </div>
        </div>

        <div>
          <span className="badge badge-butter">
            <Sparkle size={13} /> Hecho a mano en el sur de Chile
          </span>

          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight">
            Columpio ergonómico
          </h1>
          <p className="mt-2 text-lg font-bold text-foreground/80">
            Diversión y desarrollo en un solo movimiento.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <span className="font-display text-[28px] font-semibold text-pink-dark">
              $36.990
            </span>
            <span className="badge badge-mint">Envío gratis a todo Chile</span>
          </div>

          <ul className="mt-7 space-y-3">
            {BENEFICIOS.map((b) => (
              <li key={b} className="flex items-start gap-3 text-foreground/85">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint">
                  <Check size={14} strokeWidth={3} />
                </span>
                <span className="font-semibold">{b}</span>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <a
              href="https://wa.me/56937661841?text=Hola!%20Quiero%20info%20del%20columpio%20ergon%C3%B3mico"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary flex-1"
            >
              <MessageCircle size={18} /> Comprar por WhatsApp
            </a>
            <a
              href="https://instagram.com/conamordemama_sur"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex-1"
            >
              Escribir por Instagram
            </a>
          </div>

          <p className="mt-5 text-sm font-bold text-muted">
            Entregas en La Unión · Envíos gratis a todo Chile
          </p>
        </div>
      </div>

      {/* ── Ficha técnica ── */}
      <section className="mt-24">
        <span className="eyebrow">
          <Sparkle size={13} /> Especificaciones
        </span>
        <h2 className="mt-4 font-display text-3xl font-semibold md:text-4xl">
          Ficha técnica
        </h2>

        <div className="mt-9 grid gap-5 sm:grid-cols-2">
          {FICHA.map((f) => (
            <div key={f.t} className="rounded-lg bg-surface p-6 shadow-soft">
              <p className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-muted">
                {f.t}
              </p>
              <p className="mt-2 font-semibold leading-relaxed text-foreground/85">
                {f.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Tonos / diseños ── */}
      <TonosSection />

      {/* ── FAQ ── */}
      <section id="faq" className="mt-24">
        <span className="eyebrow">
          <Sparkle size={13} /> Resolvemos tus dudas
        </span>
        <h2 className="mt-4 font-display text-3xl font-semibold md:text-4xl">
          Preguntas frecuentes
        </h2>

        <div className="mt-9 max-w-2xl space-y-4">
          {FAQ.map((f) => (
            <details
              key={f.q}
              className="group rounded-lg bg-surface px-6 py-5 shadow-soft"
            >
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-medium">
                {f.q}
                <span className="shrink-0 font-display text-xl text-pink-dark transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-foreground/80">{f.a}</p>
            </details>
          ))}
        </div>

        <p className="mt-7 text-sm font-bold text-muted">
          ¿Otra duda?{" "}
          <Link
            href="/asistente"
            className="text-pink-dark underline underline-offset-2"
          >
            Pregúntale a nuestra asistente
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
