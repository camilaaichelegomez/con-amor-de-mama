import Link from "next/link";

type FotoRevision = {
  archivo: string;
  nombre: string;
  grupo: string;
  estado: "Catálogo actual" | "Pendiente de confirmar";
  nota: string;
};

const fotos: FotoRevision[] = [
  ["dinosaurio.jpg", "Dinosaurios · vista lateral", "Dinosaurios", "Catálogo actual", "Vista secundaria optimizada."],
  ["dinosaurio3.jpg", "Dinosaurios · vista frontal", "Dinosaurios", "Catálogo actual", "Vista principal optimizada."],
  ["dinosaurios.jpg", "Dinosaurios · detalle frontal", "Dinosaurios", "Catálogo actual", "Vista secundaria optimizada."],
  ["fauna-chilena.jpg", "Fauna chilena", "Fauna chilena", "Catálogo actual", "Queda como borrador hasta confirmar disponibilidad."],
  ["fauna-marinaa.jpg", "Fauna marina · vista frontal", "Fauna marina", "Catálogo actual", "Queda como borrador hasta confirmar disponibilidad."],
  ["fauna-marina.jpg", "Fauna marina · toma de baja resolución", "Fauna marina", "Pendiente de confirmar", "No se incorporó por su baja resolución."],
  ["elefantesmezclilla.jpg", "Elefantes · rosa y azul", "Elefantes", "Pendiente de confirmar", "Nuevo estampado por revisar."],
  ["elefantesmezclilla2.jpg", "Elefantes · rosa y azul frontal", "Elefantes", "Pendiente de confirmar", "Vista alternativa del mismo estampado."],
  ["elefantesrosado.jpg", "Elefantes · rosado", "Elefantes", "Pendiente de confirmar", "Nuevo estampado por revisar."],
  ["elefantesrosado2.jpg", "Elefantes · rosado frontal", "Elefantes", "Pendiente de confirmar", "Vista alternativa del mismo estampado."],
  ["elfantesverde.jpg", "Elefantes · verde azulado", "Elefantes", "Pendiente de confirmar", "Nuevo estampado por revisar."],
  ["elefantesverde2.jpg", "Elefantes · verde azulado frontal", "Elefantes", "Pendiente de confirmar", "Vista alternativa del mismo estampado."],
  ["perritosazul.jpg", "Perritos · azul", "Perritos", "Pendiente de confirmar", "Nuevo estampado por revisar."],
  ["perritosazul2.jpg", "Perritos · azul frontal", "Perritos", "Pendiente de confirmar", "Vista alternativa del mismo estampado."],
  ["unicorniorosado.jpg", "Unicornio · rosado", "Unicornios", "Pendiente de confirmar", "Estampado distinto al unicornio pastel actual."],
  ["unicorniorosado2.jpg", "Unicornio · rosado frontal", "Unicornios", "Pendiente de confirmar", "Vista alternativa del mismo estampado."],
  ["unicornio.jpg", "Unicornio · toma lateral nueva", "Unicornios", "Catálogo actual", "Se conserva como referencia de la ficha actual."],
  ["unicornios.jpg", "Unicornio · toma frontal nueva", "Unicornios", "Catálogo actual", "Se conserva como referencia de la ficha actual."],
  ["img_20261206_132517319_mp--1-.jpg", "IMG 132517319", "Dinosaurios", "Pendiente de confirmar", "Toma nueva sin identificación comercial."],
  ["img_20261206_132540747_mp--1-.jpg", "IMG 132540747", "Dinosaurios", "Pendiente de confirmar", "Toma nueva sin identificación comercial."],
  ["img_20261206_133224324_mp--1-.jpg", "IMG 133224324", "Fauna marina", "Pendiente de confirmar", "Toma nueva sin identificación comercial."],
  ["img_20261206_133228533_mp--1-.jpg", "IMG 133228533", "Fauna marina", "Pendiente de confirmar", "Toma nueva sin identificación comercial."],
  ["img_20261206_133317265_mp--1-.jpg", "IMG 133317265", "Fauna marina", "Pendiente de confirmar", "Toma nueva sin identificación comercial."],
  ["img_20261206_133415741--1-.jpg", "IMG 133415741", "Fauna marina", "Pendiente de confirmar", "Vista posterior; revisar si aporta a la galería."],
  ["img_20261206_134330413_mp--1-.jpg", "IMG 134330413", "Unicornios", "Pendiente de confirmar", "Toma nueva sin identificación comercial."],
].map(([archivo, nombre, grupo, estado, nota]) => ({ archivo, nombre, grupo, estado, nota }) as FotoRevision);

export const metadata = { title: "Revisión de fotografías · Con Amor de Mamá Sur" };

export default function RevisionFotosPage() {
  const pendientes = fotos.filter((foto) => foto.estado === "Pendiente de confirmar");

  return (
    <div className="bg-sky-light/40 px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <Link href="/admin" className="text-sm font-extrabold text-pink-dark underline underline-offset-4">
          Volver al panel administrativo
        </Link>
        <div className="mt-5 max-w-3xl">
          <span className="badge badge-butter">Galería privada de revisión</span>
          <h1 className="mt-4 font-display text-4xl text-foreground md:text-5xl">Fotografías por confirmar</h1>
          <p className="mt-4 text-lg font-semibold text-foreground/75">
            {pendientes.length} archivos quedaron fuera del catálogo para que puedas confirmar estampado, disponibilidad y agrupación. Esta página no modifica stock ni publica productos.
          </p>
          <p className="mt-3 text-sm font-bold text-foreground/65">
            Las imágenes mostradas son copias optimizadas para revisión. Los originales permanecen en «columpios en stock».
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {fotos.map((foto) => (
            <article key={foto.archivo} className="sticker-card overflow-hidden p-3">
              <a href={`/revision-fotos/${foto.archivo}`} target="_blank" rel="noreferrer" aria-label={`Abrir ${foto.nombre} en tamaño completo`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/revision-fotos/${foto.archivo}`} alt={foto.nombre} className="h-64 w-full rounded-[20px] object-cover" loading="lazy" />
              </a>
              <div className="p-3 pb-1">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-xl">{foto.nombre}</h2>
                  <span className={`rounded-full px-2 py-1 text-xs font-extrabold ${foto.estado === "Catálogo actual" ? "bg-mint text-foreground" : "bg-butter text-foreground"}`}>
                    {foto.estado === "Catálogo actual" ? "Actual" : "Pendiente"}
                  </span>
                </div>
                <p className="mt-1 text-sm font-extrabold text-pink-dark">{foto.grupo}</p>
                <p className="mt-2 text-sm font-semibold text-foreground/70">{foto.nota}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="sticker-card mt-10 bg-white p-6">
          <h2 className="font-display text-2xl">Pendientes antes de publicar estos diseños</h2>
          <p className="mt-2 font-semibold text-foreground/75">
            Confirma qué estampados están realmente disponibles y qué fotografías pertenecen a cada producto. Luego podrán cargarse desde el panel administrativo sin inventar stock. Los dos videos originales también se conservaron en la carpeta de origen, pero no se publicaron en el catálogo.
          </p>
        </div>
      </div>
    </div>
  );
}
