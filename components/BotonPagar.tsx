"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";

export default function BotonPagar({
  diseno,
  className = "",
}: {
  diseno: string;
  className?: string;
}) {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);

  async function pagar() {
    setError(false);
    setCargando(true);
    try {
      const res = await fetch("/api/pago", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ diseno }),
      });
      const data = await res.json();
      if (!res.ok || !data.initPoint) throw new Error(data.error || "Error");
      window.location.href = data.initPoint;
    } catch {
      setError(true);
      setCargando(false);
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={pagar}
        disabled={cargando}
        className="btn-secondary w-full !px-4 !py-2 !text-[15px] disabled:opacity-60 sm:w-auto sm:shrink-0"
      >
        <CreditCard size={16} />
        {cargando ? "Abriendo pago…" : "Pagar ahora"}
      </button>
      {error && (
        <p className="mt-1.5 text-xs font-bold text-pink-dark">
          No pudimos abrir el pago. Prueba de nuevo o escríbenos por WhatsApp.
        </p>
      )}
    </div>
  );
}
