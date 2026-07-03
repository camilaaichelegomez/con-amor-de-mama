import Link from "next/link";
import TonosSection from "@/components/TonosSection";
import { Check, MessageCircle, Truck } from "lucide-react";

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
  { t: "Precio", d: "$36.990 · Envío GRATIS a todo Chile." },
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
    a: "Hacemos entregas en La Unión y enviamos a todo Chile con envío GRATIS. Escríbenos por WhatsApp o Instagram y coordinamos el despacho hasta tu casa.",
  },
];

export default function ProductoPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">

      {/* ── Imagen + compra ── */}
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/fotos/IMG_20240724_102350_802.jpg"
            alt="Columpio ergonómico Con Amor de Mamá Sur"
            className="aspect-square w-full rounded-xl object-cover ring-1 ring-line"
          />
          <div className="mt-3 grid grid-cols-4 gap-2">
            {[
              "/fotos/IMG_20240724_102350_840.jpg",
              "/fotos/IMG_20240724_102350_897.jpg",
              "/fotos/IMG_20240724_102350_696.jpg",
              "/fotos/IMG_20240724_102350_802.jpg",
            ].map((src, i) => (
              <div key={i} className="overflow-hidden rounded-lg ring-1 ring-line">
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
          <span className="text-xs font-semibold uppercase tracking-widest text-muted">
            Hecho a mano en La Unión, sur de Chile
          </span>

          <h1 className="mt-3 font-serif text-4xl font-bold leading-tight">
            Columpio Ergonómico
          </h1>
          <p className="mt-2 font-serif text-xl italic text-tierra-deep">
            Diversión y desarrollo en un solo movimiento.
          </p>
          <p className="mt-4 leading-relaxed text-foreground/75">
            Un columpio que divierte y estimula a tu bebé mientras se mece. Sin base
            rígida, se adapta a su cuerpecito — hecho a mano con amor en el sur de Chile.
          </p>

          <div className="mt-6 flex items-baseline gap-4 border-y border-line py-5">
            <span className="font-serif text-4xl font-bold text-rosa-deep">$36.990</span>
            <span className="text-sm font-semibold text-menta-deep">Envío GRATIS</span>
          </div>

          <ul className="mt-6 space-y-3">
            {BENEFICIOS.map((b) => (
              <li key={b} className="flex items-start gap-3 text-foreground/80">
                <Check size={17} className="mt-0.5 shrink-0 text-menta-deep" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="https://wa.me/56937661841?text=Hola!%20Quiero%20info%20del%20columpio%20ergon%C3%B3mico"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-rosa-deep px-7 py-3.5 font-semibold text-white transition-opacity hover:opacity-90"
            >
              <MessageCircle size={18} /> Comprar por WhatsApp
            </a>
            <a
              href="https://instagram.com/conamordemama_sur"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-line bg-background px-7 py-3.5 font-semibold transition-colors hover:border-tierra"
            >
              Escribir por Instagram
            </a>
          </div>

          <div className="mt-5 flex items-center gap-2 text-sm text-muted">
            <Truck size={15} /> Entregas en La Unión · Envíos GRATIS a todo Chile
          </div>
        </div>
      </div>

      {/* ── Ficha técnica ── */}
      <section className="mt-20 border-t border-line pt-12">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted">
          Especificaciones
        </span>
        <h2 className="mt-2 font-serif text-3xl font-bold">Ficha técnica</h2>

        <dl className="mt-8 grid gap-x-10 gap-y-0 sm:grid-cols-2">
          {FICHA.map((f) => (
            <div key={f.t} className="border-b border-line py-5">
              <dt className="text-xs font-semibold uppercase tracking-widest text-muted">
                {f.t}
              </dt>
              <dd className="mt-1.5 leading-relaxed text-foreground/80">{f.d}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Tonos / diseños ── */}
      <TonosSection />

      {/* ── FAQ ── */}
      <section id="faq" className="mt-20 border-t border-line pt-12">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted">
          Resolvemos tus dudas
        </span>
        <h2 className="mt-2 font-serif text-3xl font-bold">Preguntas frecuentes</h2>

        <div className="mx-auto mt-8 max-w-2xl divide-y divide-line rounded-xl border border-line bg-cream">
          {FAQ.map((f) => (
            <details key={f.q} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.q}
                <span className="shrink-0 text-rosa-deep transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-foreground/75">{f.a}</p>
            </details>
          ))}
        </div>

        <p className="mt-6 text-sm text-muted">
          ¿Otra duda?{" "}
          <Link href="/asistente" className="font-semibold text-rosa-deep underline underline-offset-2">
            Pregúntale a nuestra asistente
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
