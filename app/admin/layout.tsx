import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { respuestaAdmin } from "@/lib/admin-auth";

const SECCIONES = [
  ["Resumen","/admin"],["Productos","/admin?tab=productos"],["Inventario","/admin?tab=inventario"],
  ["Pedidos","/admin/pedidos"],["Configuración comercial","/admin?tab=configuracion"],
];

export default async function AdminLayout({ children }: {children: React.ReactNode}) {
  if (respuestaAdmin(await headers())) notFound();
  return (
    <div className="min-h-[70vh] bg-[#fff8f4]">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-8">
          <p className="font-display text-2xl font-semibold">Administración</p>
          <nav aria-label="Panel de tienda" className="mt-3 flex flex-wrap gap-2">
            {SECCIONES.map(([texto,url]) => (
              <Link key={url} href={url} className="inline-flex min-h-11 items-center rounded-full border border-line px-3 text-sm font-bold text-foreground transition hover:border-pink-dark hover:bg-pink-light">
                {texto}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
