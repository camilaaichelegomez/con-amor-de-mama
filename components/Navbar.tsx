"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { HeartBubble, Sparkle } from "@/components/decor";
import CartButton from "@/components/CartButton";

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/producto", label: "El columpio" },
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
          <HeartBubble size={30} className="text-pink" />
          <span className="leading-none">
            <span className="block font-display text-xl font-semibold text-foreground">
              Con Amor de Mamá
            </span>
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-muted">
              Sur · La Unión, Chile
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-[15px] font-bold text-foreground/80 transition-colors hover:text-pink-dark"
            >
              {l.label}
            </Link>
          ))}
          <Link href="/producto" className="btn-primary btn-sm">
            Comprar
          </Link>
          <CartButton />
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <CartButton />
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
        <div className="bg-gradient-hero absolute left-0 right-0 top-full z-40 h-[calc(100dvh-74px)] md:hidden">
          <div className="relative flex h-full flex-col items-center justify-center gap-8 px-8 pb-24">
            <Sparkle size={22} className="absolute left-10 top-16 text-butter" />
            <Sparkle size={16} className="absolute right-12 top-32 text-pink" />
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="font-display text-3xl font-semibold text-foreground"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/producto"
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
