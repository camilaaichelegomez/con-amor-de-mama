"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, MoonStar } from "lucide-react";
import { Sparkle } from "@/components/decor";
import CartButton from "@/components/CartButton";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/tienda", label: "Tienda" },
  { href: "/#taller", label: "Taller" },
  { href: "/libros", label: "Libros" },
  { href: "/#comunidad", label: "Contacto" },
  { href: "/articulos", label: "Artículos" },
  { href: "/asistente", label: "Asistente" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b-2 border-line bg-background/90 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <MoonStar size={30} className="text-pink" />
          <span className="leading-none">
            <span className="block font-display text-lg sm:text-xl font-semibold text-foreground">
              Con Amor de Mamá
            </span>
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-muted">
              Sur · La Unión, Chile
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-4 lg:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-[15px] font-bold text-foreground/80 transition-colors hover:text-pink-dark"
            >
              {l.label}
            </Link>
          ))}
          <Link href="/tienda#tonos" className="btn-primary btn-sm">
            Comprar
          </Link>
          <CartButton onClick={() => setOpen(false)} />
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <CartButton onClick={() => setOpen(false)} />
          <button
            className="flex h-11 w-11 items-center justify-center rounded-full text-foreground"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
          >
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="bg-gradient-hero absolute left-0 right-0 top-full z-40 h-[calc(100dvh-74px)] lg:hidden">
          <div className="relative flex h-full flex-col items-center justify-start gap-5 px-8 py-6 overflow-auto">
            <Sparkle size={22} className="absolute left-10 top-16 text-butter" />
            <Sparkle size={16} className="absolute right-12 top-32 text-pink" />
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="font-display text-2xl font-semibold text-foreground"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/tienda#tonos"
              onClick={() => setOpen(false)}
              className="btn-primary mt-4"
            >
              Comprar
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
