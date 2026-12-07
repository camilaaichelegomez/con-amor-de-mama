import { supabaseAdmin } from "@/lib/supabase-admin";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { respuestaAdmin } from "@/lib/admin-auth";
import { formatoCLP } from "@/lib/producto";

export const metadata = { title: "Pedidos · Panel privado" };
export const dynamic = "force-dynamic";

interface Pedido {
  id: number;
  referencia: string;
  diseno: string;
  cantidad: number;
  nombre: string;
  telefono: string;
  direccion: string;
  comuna: string;
  estado: string;
  monto: number | null;
  despacho?: number;
  created_at: string;
}

const ESTADO_LABEL: Record<string, string> = {
  approved: "Pagado",
  pendiente: "Esperando pago",
  pending: "Pendiente",
  rejected: "Rechazado",
  in_process: "En revisión",
  reserva_liberada: "Reserva liberada",
  revision_pago_tardio: "Pago tardío · revisar inventario",
};

function badgeClase(estado: string) {
  if (estado === "approved") return "badge-mint";
  if (estado === "rejected") return "badge-pink";
  return "badge-butter";
}

export default async function PedidosAdminPage() {
  if (respuestaAdmin(await headers())) notFound();
  const supabase = supabaseAdmin();
  if (!supabase) {
    return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <p className="font-semibold text-foreground/80">
          Supabase no está configurado (falta SUPABASE_URL o SUPABASE_SERVICE_KEY).
        </p>
      </div>
    );
  }

  const { data, error } = await supabase
    .from("pedidos")
    .select("*")
    .order("created_at", { ascending: false });

  const pedidos = (data ?? []) as Pedido[];

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold">Pedidos</h1>
        <a href="/admin/pedidos/exportar" className="btn-secondary btn-sm">
          Descargar lista (CSV)
        </a>
      </div>
      <p className="mt-2 text-sm font-semibold text-muted">
        {pedidos.length} pedido{pedidos.length === 1 ? "" : "s"} registrado
        {pedidos.length === 1 ? "" : "s"}. El pago se confirma solo (verde);
        revisa siempre el detalle real en{" "}
        <a
          href="https://www.mercadopago.cl/activities"
          target="_blank"
          rel="noopener noreferrer"
          className="text-pink-dark underline underline-offset-2"
        >
          Mercado Pago
        </a>
        .
      </p>

      {error && (
        <p className="mt-6 font-semibold text-pink-dark">
          No pudimos leer los pedidos.
        </p>
      )}

      {!error && pedidos.length === 0 && (
        <p className="mt-10 font-semibold text-muted">Todavía no hay pedidos.</p>
      )}

      <div className="mt-8 flex flex-col gap-4">
        {pedidos.map((p) => (
          <div key={p.id} className="sticker-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-semibold">
                  {p.cantidad > 1 ? `${p.cantidad}× ` : ""}
                  {p.diseno}
                </p>
                <p className="text-xs font-bold text-muted">
                  {new Date(p.created_at).toLocaleString("es-CL")}
                  {" · ref "}
                  {p.referencia.slice(0, 8)}
                </p>
              </div>
              <span className={`badge ${badgeClase(p.estado)}`}>
                {ESTADO_LABEL[p.estado] ?? p.estado}
              </span>
            </div>

            <div className="mt-4 grid gap-1.5 text-sm font-semibold text-foreground/85 sm:grid-cols-2">
              <p>
                <span className="text-muted">Nombre: </span>
                {p.nombre}
              </p>
              <p>
                <span className="text-muted">Teléfono: </span>
                <a
                  href={`https://wa.me/${p.telefono.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-pink-dark underline underline-offset-2"
                >
                  {p.telefono}
                </a>
              </p>
              <p className="sm:col-span-2">
                <span className="text-muted">Dirección: </span>
                {p.direccion}, {p.comuna}
              </p>
              {p.monto != null && (
                <p><span className="text-muted">Productos </span>{formatoCLP(p.monto)}</p>
              )}
              {!!p.despacho && <p><span className="text-muted">Despacho </span>{formatoCLP(p.despacho)}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
