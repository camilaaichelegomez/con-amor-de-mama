import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 md:grid-cols-4">
        <div className="sm:col-span-2 md:col-span-1">
          <p className="font-serif text-lg font-bold italic">Con Amor de Mamá Sur</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            Columpios ergonómicos artesanales para bebés, hechos a mano en La Unión,
            sur de Chile.
          </p>
          <div className="mt-5 flex gap-5">
            <a
              href="https://instagram.com/conamordemama_sur"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-foreground/70 underline underline-offset-2 hover:text-rosa-deep"
            >
              Instagram
            </a>
            <a
              href="https://wa.me/56937661841"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-foreground/70 underline underline-offset-2 hover:text-rosa-deep"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted">
            Tienda
          </p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/producto" className="text-foreground/70 hover:text-rosa-deep">
                El Columpio
              </Link>
            </li>
            <li>
              <Link href="/producto#tonos" className="text-foreground/70 hover:text-rosa-deep">
                Diseños disponibles
              </Link>
            </li>
            <li>
              <Link href="/producto#faq" className="text-foreground/70 hover:text-rosa-deep">
                Preguntas frecuentes
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted">
            Aprende
          </p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/articulos" className="text-foreground/70 hover:text-rosa-deep">
                Artículos de crianza
              </Link>
            </li>
            <li>
              <Link href="/asistente" className="text-foreground/70 hover:text-rosa-deep">
                Asistente de crianza
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted">
            Contacto
          </p>
          <p className="text-sm text-foreground/70">@conamordemama_sur</p>
          <p className="mt-1 text-sm text-foreground/70">La Unión, Los Ríos, Chile</p>
        </div>
      </div>

      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © {new Date().getFullYear()} Con Amor de Mamá Sur · Hecho con amor en el sur de Chile
      </div>
    </footer>
  );
}
