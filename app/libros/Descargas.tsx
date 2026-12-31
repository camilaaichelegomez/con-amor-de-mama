import Image from "next/image";
import { Download } from "lucide-react";

const titulos = [
  {
    id: "animales-de-chile",
    nombre: "Animales de Chile",
    detalle: "50 especies para descubrir y colorear, desde el pudú hasta el cóndor.",
    paginas: 105, mb: "30,2",
  },
  {
    id: "criaturas-magicas-del-bosque",
    nombre: "Criaturas mágicas del bosque",
    detalle: "99 láminas de fantasía para pintar con los colores que tú elijas.",
    paginas: 100, mb: "28,4",
  },
  {
    id: "el-jardin-fantastico",
    nombre: "El jardín fantástico",
    detalle: "Un jardín de hadas, duendes y animales del bosque para colorear.",
    paginas: 174, mb: "14,4",
  },
  {
    id: "siete-cuentos-botanicos",
    nombre: "Siete cuentos botánicos",
    detalle: "Acompaña a Minerva y Luna en siete historias ilustradas para leer en familia.",
    paginas: 63, mb: "37,2",
  },
];

export default function Descargas() {
  return (
    <section id="descargas" style={{ scrollMarginTop: 112 }} aria-labelledby="titulo-descargas">
      <h2 id="titulo-descargas" className="text-3xl md:text-4xl">Libros gratis de El Floema</h2>
      <p className="mt-3 mb-7">Descarga el PDF completo sin registrarte. Para colorear, puedes imprimir solo las láminas que quieras.</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {titulos.map(({ id, nombre, detalle, paginas, mb }) => (
          <article key={id} className="flex min-w-0 flex-col rounded-xl border border-line bg-surface p-4 shadow-soft">
            <Image unoptimized src={`/descargas/${id}.webp`} alt={`Portada de ${nombre}`}
              width={720} height={960} className="mx-auto mb-5 aspect-[3/4] w-full max-w-60 object-contain" />
            <h3 className="text-2xl">{nombre}</h3>
            <p className="mt-2 mb-5">{detalle}</p>
            <p className="mt-auto mb-3 text-sm font-bold text-pink-dark">{paginas} páginas · PDF · {mb} MB</p>
            <a href={`/descargas/${id}.pdf`} download aria-label={`Descargar gratis ${nombre} en PDF`}
              className="btn-primary w-full !px-2"><Download size={18} aria-hidden="true"/>Descargar gratis</a>
          </article>
        ))}
      </div>
    </section>
  );
}
