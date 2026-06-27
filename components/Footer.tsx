import Link from "next/link";
import { Camera, MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-beige-soft">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div className="sm:col-span-2 md:col-span-1">
          <p className="font-serif text-lg font-semibold">Con Amor de Mamá Sur</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
            Columpios ergonómicos artesanales para bebés, hechos con amor en La Unión,
            sur de Chile.
          </p>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-tierra">
            Tienda
          </p>
          <ul className="space-y-2 text-sm text-foreground/80">
            <li><Link href="/producto" className="hover:text-rosa-deep">El Columpio</Link></li>
            <li><Link href="/producto#beneficios" className="hover:text-rosa-deep">Beneficios</Link></li>
            <li><Link href="/producto#faq" className="hover:text-rosa-deep">Preguntas frecuentes</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-tierra">
            Aprende
          </p>
          <ul className="space-y-2 text-sm text-foreground/80">
            <li><Link href="/articulos" className="hover:text-rosa-deep">Artículos</Link></li>
            <li><Link href="/asistente" className="hover:text-rosa-deep">Asistente de crianza</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-tierra">
            Conversemos
          </p>
          <div className="flex gap-3">
            <a
              href="https://instagram.com/conamordemama_sur"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-rosa/40 text-rosa-deep transition-colors hover:bg-rosa/70"
              aria-label="Instagram"
            >
              <Camera size={18} />
            </a>
            <a
              href="https://wa.me/56900000000"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-menta/50 text-menta-deep transition-colors hover:bg-menta/80"
              aria-label="WhatsApp"
            >
              <MessageCircle size={18} />
            </a>
          </div>
          <p className="mt-3 text-xs text-muted">@conamordemama_sur</p>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © {new Date().getFullYear()} Con Amor de Mamá Sur · Hecho con 🤍 en el sur de Chile
      </div>
    </footer>
  );
}
