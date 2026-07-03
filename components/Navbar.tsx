"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/producto", label: "El Columpio" },
  { href: "/articulos", label: "Artículos" },
  { href: "/asistente", label: "Asistente" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background/90 backdrop-blur-sm">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex flex-col leading-none" onClick={() => setOpen(false)}>
          <span className="font-serif text-xl font-bold italic text-foreground">
            Con Amor de Mamá
          </span>
          <span className="text-[10px] font-normal uppercase tracking-[0.3em] text-muted">
            Sur · La Unión, Chile
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm text-foreground/70 transition-colors hover:text-rosa-deep"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/producto"
            className="rounded-md bg-rosa-deep px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Comprar
          </Link>
        </div>

        <button
          className="md:hidden text-foreground"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menú"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-line bg-background px-5 py-5 md:hidden">
          <div className="flex flex-col gap-5">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="text-base text-foreground/80"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/producto"
              onClick={() => setOpen(false)}
              className="rounded-md bg-rosa-deep px-5 py-2.5 text-center text-sm font-semibold text-white"
            >
              Comprar
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
