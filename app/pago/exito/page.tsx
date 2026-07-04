import Link from "next/link";
import { Sparkle, HeartBubble } from "@/components/decor";

export const metadata = { title: "¡Pago exitoso! · Con Amor de Mamá Sur" };

export default function PagoExitoPage() {
  return (
    <div className="bg-gradient-hero relative overflow-hidden">
      <Sparkle size={20} className="float-anim absolute left-[10%] top-16 text-butter" />
      <Sparkle size={16} className="float-anim-delay absolute right-[12%] top-28 text-pink-dark" />
      <div className="relative mx-auto max-w-lg px-5 py-24 text-center">
        <div className="sticker-card mx-auto flex h-20 w-20 items-center justify-center bg-surface">
          <HeartBubble size={40} className="text-pink-dark" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-semibold md:text-4xl">
          ¡Tu pago se realizó con éxito!
        </h1>
        <p className="mt-4 font-semibold text-foreground/80">
          Gracias por confiar en nosotras. Vamos a coser tu columpio con mucho
          cariño y te contactaremos por WhatsApp para coordinar el envío.
        </p>
        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <a
            href="https://wa.me/56937661841?text=Hola!%20Acabo%20de%20pagar%20mi%20columpio%20ergon%C3%B3mico"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary w-full sm:w-auto"
          >
            Avisar por WhatsApp
          </a>
          <Link href="/" className="btn-secondary w-full sm:w-auto">
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
