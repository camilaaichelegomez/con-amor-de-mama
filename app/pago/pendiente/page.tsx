import Link from "next/link";
import { Sparkle } from "@/components/decor";

export const metadata = { title: "Pago en proceso · Con Amor de Mamá Sur" };

export default function PagoPendientePage() {
  return (
    <div className="mx-auto max-w-lg px-5 py-24 text-center">
      <span className="badge badge-butter mx-auto">
        <Sparkle size={13} /> Un momento más
      </span>
      <h1 className="mt-5 font-display text-3xl font-semibold md:text-4xl">
        Tu pago está en proceso
      </h1>
      <p className="mt-4 font-semibold text-foreground/80">
        Algunos medios de pago (como transferencias o efectivo) demoran un
        poco más en confirmarse. Te avisaremos apenas se acredite y coordinamos
        el envío por WhatsApp.
      </p>
      <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        <Link href="/" className="btn-primary w-full sm:w-auto">
          Volver al inicio
        </Link>
        <a
          href="https://wa.me/56937661841?text=Hola!%20Mi%20pago%20qued%C3%B3%20pendiente"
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
