"use client";

import { useState, FormEvent } from "react";
import { X } from "lucide-react";

export interface DatosEnvio {
  nombre: string;
  telefono: string;
  direccion: string;
  comuna: string;
}

export default function ModalDatosEnvio({
  resumen,
  onCancelar,
  onConfirmar,
  cargando,
  error,
}: {
  resumen: string;
  onCancelar: () => void;
  onConfirmar: (datos: DatosEnvio) => void;
  cargando: boolean;
  error: boolean;
}) {
  const [datos, setDatos] = useState<DatosEnvio>({
    nombre: "",
    telefono: "",
    direccion: "",
    comuna: "",
  });

  function campo(key: keyof DatosEnvio) {
    return {
      value: datos[key],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setDatos((d) => ({ ...d, [key]: e.target.value })),
    };
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    onConfirmar(datos);
  }

  return (
    <div
      className="fixed inset-0 z-[60] overflow-y-auto bg-foreground/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Datos de envío"
      onClick={onCancelar}
    >
      <div className="flex min-h-full items-center justify-center py-8">
        <div
          className="sticker-card w-full max-w-sm bg-surface p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-muted">
                {resumen}
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold">
                ¿A dónde lo enviamos?
              </h2>
            </div>
            <button
              type="button"
              onClick={onCancelar}
              aria-label="Cerrar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground/60 hover:text-foreground"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-3.5">
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Nombre completo
              <input
                required
                maxLength={100}
                placeholder="Camila Aichele"
                className="rounded-[12px] border-2 border-line bg-background px-3.5 py-2.5 text-base font-semibold outline-none focus:border-pink"
                {...campo("nombre")}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Teléfono (WhatsApp)
              <input
                required
                type="tel"
                maxLength={20}
                placeholder="+56 9 1234 5678"
                className="rounded-[12px] border-2 border-line bg-background px-3.5 py-2.5 text-base font-semibold outline-none focus:border-pink"
                {...campo("telefono")}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Dirección
              <input
                required
                maxLength={150}
                placeholder="Calle, número, depto/casa"
                className="rounded-[12px] border-2 border-line bg-background px-3.5 py-2.5 text-base font-semibold outline-none focus:border-pink"
                {...campo("direccion")}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Comuna
              <input
                required
                maxLength={80}
                placeholder="La Unión"
                className="rounded-[12px] border-2 border-line bg-background px-3.5 py-2.5 text-base font-semibold outline-none focus:border-pink"
                {...campo("comuna")}
              />
            </label>

            {error && (
              <p className="text-xs font-bold text-pink-dark">
                No pudimos abrir el pago. Revisa los datos e intenta de nuevo.
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="btn-primary mt-1.5 w-full disabled:opacity-60"
            >
              {cargando ? "Abriendo pago…" : "Continuar al pago"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
