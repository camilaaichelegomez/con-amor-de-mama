import Image from "next/image";
import Link from "next/link";
import { HeartBubble } from "@/components/decor";

export default function Footer() {
  return (
    <footer className="mt-24">
      <div className="chapter" aria-hidden="true">✦　☾　✦</div>
      <div className="bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 md:grid-cols-4">
          <div className="sm:col-span-2 md:col-span-1">
            <p className="flex items-center gap-2 font-display text-lg font-semibold">
              <Image className="seal" unoptimized src="/identidad/pajarito.webp" alt="" width={42} height={42}/><HeartBubble size={22} className="text-pink" />
              Con Amor de Mamá Sur
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              Columpios ergonómicos artesanales para bebés, hechos a mano en La
              Unión, sur de Chile.
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-pink-dark">
              Una rama del universo El Floema
            </p>
            <div className="mt-5 flex gap-5">
              <a
                href="https://instagram.com/conamordemama_sur"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-bold text-pink-dark underline underline-offset-2 hover:text-foreground"
              >
                Instagram
              </a>
              <a
                href="https://wa.me/56937661841"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-bold text-pink-dark underline underline-offset-2 hover:text-foreground"
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div>
            <p className="mb-4 text-[13px] font-extrabold uppercase tracking-[0.08em] text-muted">
              Tienda
            </p>
            <ul className="space-y-2.5 text-sm font-semibold">
              <li>
                <Link href="/producto" className="text-foreground/75 hover:text-pink-dark">
                  El columpio
                </Link>
              </li>
              <li>
                <Link href="/tienda" className="text-foreground/75 hover:text-pink-dark">
                  Diseños disponibles
                </Link>
              </li>
              <li>
                <Link href="/producto#faq" className="text-foreground/75 hover:text-pink-dark">
                  Preguntas frecuentes
                </Link>
              </li>
              <li>
                <Link href="/libros" className="text-foreground/75 hover:text-pink-dark">
                  Libros y cuentos
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-[13px] font-extrabold uppercase tracking-[0.08em] text-muted">
              Aprende
            </p>
            <ul className="space-y-2.5 text-sm font-semibold">
              <li>
                <Link href="/articulos" className="text-foreground/75 hover:text-pink-dark">
                  Artículos de crianza
                </Link>
              </li>
              <li>
                <Link href="/asistente" className="text-foreground/75 hover:text-pink-dark">
                  Asistente de crianza
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-[13px] font-extrabold uppercase tracking-[0.08em] text-muted">
              Contacto
            </p>
            <p className="text-sm font-semibold text-foreground/75">@conamordemama_sur</p>
            <p className="mt-1 text-sm font-semibold text-foreground/75">
              La Unión, Los Ríos, Chile
            </p>
          </div>
        </div>

        <div className="border-t-2 border-line py-5 text-center text-[13px] font-bold text-muted">
          © {new Date().getFullYear()} Con Amor de Mamá Sur · Hecho con amor en el
          sur de Chile
        </div>
      </div>
    </footer>
  );
}
