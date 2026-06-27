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

const PETAL = ["#F23DA0", "#11B5BB", "#FFD23F", "#7C4DE0", "#8CC63F", "#4DA8F0", "#FF6B8A", "#FF9E1B"];

function Daisy() {
  return (
    <svg width="34" height="34" viewBox="0 0 100 100" aria-hidden className="shrink-0">
      {PETAL.map((c, i) => (
        <ellipse
          key={i}
          cx="50"
          cy="24"
          rx="11"
          ry="19"
          fill={c}
          transform={`rotate(${i * 45} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="13" fill="#FFD23F" stroke="#fff" strokeWidth="2.5" />
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/85 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Daisy />
          <span className="font-serif text-lg font-bold leading-[1.05]">
            <span className="text-rosa-deep">Con</span>{" "}
            <span className="text-menta-deep">Amor</span>{" "}
            <span className="text-tierra-deep">de Mamá</span>
            <span className="block text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-foreground/55">
              Sur
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-rosa-deep"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/producto"
            className="rounded-full bg-rosa-deep px-5 py-2 text-sm font-semibold text-white transition-transform hover:scale-105"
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
        <div className="border-t border-line bg-cream px-5 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="text-base font-medium text-foreground/85"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/producto"
              onClick={() => setOpen(false)}
              className="rounded-full bg-rosa-deep px-5 py-2 text-center text-sm font-semibold text-white"
            >
              Comprar
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
