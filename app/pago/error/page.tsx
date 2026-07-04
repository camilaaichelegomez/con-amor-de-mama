import Link from "next/link";
import { Sparkle } from "@/components/decor";

export const metadata = { title: "El pago no se pudo completar · Con Amor de Mamá Sur" };

export default function PagoErrorPage() {
  return (
    <div className="mx-auto max-w-lg px-5 py-24 text-center">
      <span className="badge badge-pink mx-auto">
        <Sparkle size={13} /> Algo no funcionó
      </span>
      <h1 className="mt-5 font-display text-3xl font-semibold md:text-4xl">
        Tu pago no se pudo completar
      </h1>
      <p className="mt-4 font-semibold text-foreground/80">
        No te preocupes, no se realizó ningún cobro. Puedes intentarlo de
        nuevo o escribirnos directamente por WhatsApp para coordinar tu
        compra.
      </p>
      <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        <Link href="/producto#tonos" className="btn-primary w-full sm:w-auto">
          Volver a intentar
        </Link>
        <a
          href="https://wa.me/56937661841?text=Hola!%20Tuve%20un%20problema%20pagando%20mi%20columpio"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary w-full sm:w-auto"
        >
          Escribir por WhatsApp
        </a>
      </div>
    </div>
  );
}
