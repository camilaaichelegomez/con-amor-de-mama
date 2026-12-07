"use client";

import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { Cotizacion } from "@/lib/compra";
import { formatoCLP, textoDespacho } from "@/lib/producto";

export interface DatosEnvio {
  nombre: string;
  telefono: string;
  direccion: string;
  comuna: string;
}

const CAMPOS = [
  { id: "nombre", label: "Nombre completo", max: 100, autoComplete: "name", type: "text" },
  { id: "telefono", label: "Teléfono (WhatsApp)", max: 20, autoComplete: "tel", type: "tel" },
  { id: "direccion", label: "Dirección", max: 150, autoComplete: "street-address", type: "text" },
  { id: "comuna", label: "Comuna", max: 80, autoComplete: "address-level2", type: "text" },
] as const;

export default function ModalDatosEnvio({ onCancelar, onCotizar, onPagar, despacho }: {
  despacho?: number;
  onCancelar: () => void;
  onCotizar: (comuna: string) => Promise<Cotizacion>;
  onPagar: (datos: DatosEnvio, cotizacion: Cotizacion) => Promise<void>;
}) {
  const [datos, setDatos] = useState<DatosEnvio>({ nombre: "", telefono: "", direccion: "", comuna: "" });
  const [cotizacion, setCotizacion] = useState<Cotizacion | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function cerrar(evento: KeyboardEvent) {
      if (evento.key === "Escape" && !cargando) onCancelar();
    }
    window.addEventListener("keydown", cerrar);
    return () => window.removeEventListener("keydown", cerrar);
  }, [onCancelar, cargando]);

  async function confirmar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError("");
    setCargando(true);
    try {
      if (cotizacion) await onPagar(datos, cotizacion);
      else setCotizacion(await onCotizar(datos.comuna));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No pudimos continuar. Tu carrito sigue guardado.");
      if (cotizacion) setCotizacion(null);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-foreground/40 p-4" role="dialog" aria-modal="true"
      aria-labelledby="titulo-envio">
      <div className="mx-auto my-2 max-w-md rounded-lg border-2 border-line bg-surface p-5 shadow-soft sm:my-12 sm:p-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="titulo-envio" className="font-display text-2xl font-semibold">Datos de envío</h2>
            <p className="mt-1 text-sm font-semibold text-muted">{textoDespacho(despacho)}</p>
          </div>
          <button type="button" onClick={onCancelar} disabled={cargando} aria-label="Cerrar"
            className="grid min-h-[44px] min-w-[44px] place-items-center rounded-full text-muted"><X size={20} /></button>
        </div>
        <form onSubmit={confirmar} className="mt-4 grid gap-3">
          {CAMPOS.map(({ id, label, max, autoComplete, type }) => (
            <label key={id} className="grid gap-1 text-sm font-bold">
              {label}
              <input name={id} type={type} autoComplete={autoComplete} required maxLength={max}
                disabled={cargando} value={datos[id]}
                onChange={(evento) => {
                  const valor = evento.target.value;
                  setDatos((prev) => ({ ...prev, [id]: valor }));
                  setCotizacion(null);
                  setError("");
                }}
                className="min-h-[44px] rounded-[12px] border-2 border-line bg-background px-3 text-base outline-none focus:border-pink" />
            </label>
          ))}
          {cotizacion && (
            <dl aria-live="polite" className="grid gap-1 rounded-lg bg-background p-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatoCLP(cotizacion.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Despacho</dt><dd>{cotizacion.despacho ? formatoCLP(cotizacion.despacho) : "Gratis"}</dd></div>
              <div className="flex justify-between font-bold"><dt>Total</dt><dd>{formatoCLP(cotizacion.total)}</dd></div>
            </dl>
          )}
          {error && <p role="alert" className="text-sm font-bold text-pink-dark">{error}</p>}
          <button type="submit" disabled={cargando} className="btn-primary min-h-[44px] w-full disabled:opacity-60">
            {cargando ? "Un momento…" : cotizacion ? "Pagar con Mercado Pago" : "Calcular total"}
          </button>
        </form>
      </div>
    </div>
  );
}
