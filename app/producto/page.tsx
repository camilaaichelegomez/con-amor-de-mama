import Link from "next/link";
import { cargarCatalogo, precioColumpios } from "@/lib/catalogo-servidor";
import { catalogoConFotos } from "@/lib/fotos-catalogo";
import { formatoCLP, PRECIO_COLUMPIO, PRODUCTO, TEXTO_DESPACHO, textoDespacho } from "@/lib/producto";
import TonosSection from "@/components/TonosSection";
import { Check, MessageCircle } from "lucide-react";
import { Sparkle } from "@/components/decor";

export const metadata = {
  title: "Columpio Ergonómico para bebé · Con Amor de Mamá Sur",
  description: PRODUCTO.nombre + ". Columpios artesanales y entrega a domicilio en Chile.",
};

const BENEFICIOS = [PRODUCTO.confeccion, PRODUCTO.materiales, PRODUCTO.incluye, PRODUCTO.anclaje];

const FICHA = [
  { t: "Edad", d: PRODUCTO.edad },
  { t: "Uso", d: PRODUCTO.uso },
  { t: "Incluye", d: PRODUCTO.incluye + " " + PRODUCTO.anclaje },
  { t: "Precio y despacho", d: formatoCLP(PRECIO_COLUMPIO) + " CLP. " + TEXTO_DESPACHO },
];

const FAQ = [
  { q: "¿Desde qué edad puede usarlo mi bebé?", a: PRODUCTO.edad + " " + PRODUCTO.uso },
  { q: "¿Qué incluye el columpio?", a: PRODUCTO.incluye + " " + PRODUCTO.anclaje },
  { q: "¿Puede dormir mi bebé en el columpio?", a: PRODUCTO.uso },
  { q: "¿Hacen envíos? ¿Cuánto cuesta?", a: TEXTO_DESPACHO },
];

export const dynamic = "force-dynamic";

export default async function ProductoPage() {
  const catalogo=await cargarCatalogo();
  const precio=precioColumpios(catalogo,PRECIO_COLUMPIO);
  const despacho=textoDespacho(catalogo?.despacho);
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
            {PRODUCTO.nombre}
          </h1>
          <p className="mt-2 text-lg font-bold text-foreground/80">
            {PRODUCTO.uso}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <span className="font-display text-[28px] font-semibold text-pink-dark">
              Desde {formatoCLP(precio)}
            </span>
            <span className="badge badge-mint">Entrega gratis en La Unión</span>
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
            {despacho}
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
                {f.t==="Precio y despacho" ? "Desde "+formatoCLP(precio)+" CLP. "+despacho : f.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Tonos / diseños ── */}
      <TonosSection productos={catalogoConFotos()} />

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
              <p className="mt-3 leading-relaxed text-foreground/80">{f.a===TEXTO_DESPACHO ? despacho : f.a}</p>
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
