import Link from "next/link";
import TonosSection from "@/components/TonosSection";
import { catalogoConFotos } from "@/lib/fotos-catalogo";

export const metadata = { title: "Tienda · Con Amor de Mamá" };

export default function Tienda() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="story-banner shop">
        <p className="eyebrow">Del taller de La Unión</p>
        <h1 className="my-4 text-4xl md:text-6xl">Columpios de tela</h1>
        <Link className="btn-secondary btn-sm" href="/producto">Medidas, uso y cuidados</Link>
      </div>
      <TonosSection productos={catalogoConFotos()} />
      <aside className="mt-12 rounded-xl bg-sky-light p-7">
        <h2 className="text-3xl">Delantales en preparación</h2>
        <p>Entre harina y pequeñas huellas de manos, seguimos probando moldes.</p>
        <Link className="mt-3 inline-block underline" href="/#comunidad">Seguir las novedades del taller</Link>
      </aside>
    </div>
  );
}
