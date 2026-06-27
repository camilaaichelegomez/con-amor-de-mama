/**
 * Galería de tonos / diseños del columpio.
 *
 * 👉 PARA EDITAR: agrega o cambia los elementos de la lista TONOS.
 *    - nombre: el nombre del tono (ej. "Menta", "Estrellas rosa").
 *    - foto:   ruta de la imagen dentro de /public/tonos/ (ej. "/tonos/menta.jpg").
 *              Si la dejas vacía (""), se muestra un color de muestra como placeholder.
 *    - swatch: gradiente/color de muestra mientras no haya foto.
 *    - agotado (opcional): true para marcarlo como "Agotado".
 */
const WSP = "56937661841"; // WhatsApp de Con Amor de Mamá Sur

type Tono = {
  nombre: string;
  foto: string;
  swatch: string;
  agotado?: boolean;
};

const TONOS: Tono[] = [
  { nombre: "Menta", foto: "", swatch: "linear-gradient(135deg,#a6e7e4,#7fa593)" },
  { nombre: "Rosa", foto: "", swatch: "linear-gradient(135deg,#f7b8d4,#e8459a)" },
  { nombre: "Cielo", foto: "", swatch: "linear-gradient(135deg,#bfe0ff,#4da8f0)" },
  { nombre: "Lila", foto: "", swatch: "linear-gradient(135deg,#d9c2f5,#7c4de0)" },
  { nombre: "Arena", foto: "", swatch: "linear-gradient(135deg,#f4ede2,#c08552)" },
  { nombre: "Amarillo", foto: "", swatch: "linear-gradient(135deg,#ffe9a8,#ffd23f)" },
];

export default function TonosSection() {
  return (
    <section id="tonos" className="mt-20">
      <div className="text-center">
        <span className="text-sm font-semibold uppercase tracking-wide text-tierra">
          Elige el tuyo
        </span>
        <h2 className="mt-2 font-serif text-3xl font-bold">Nuestros tonos</h2>
        <p className="mx-auto mt-3 max-w-xl text-foreground/70">
          Cada columpio viene en distintos diseños y colores, todos hechos a mano. Elige el
          que más le va a tu bebé y a tu hogar. 🌈
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-3">
        {TONOS.map((t) => (
          <div
            key={t.nombre}
            className="group overflow-hidden rounded-3xl border border-line bg-white/70 transition-shadow hover:shadow-lg"
          >
            <div className="relative aspect-square overflow-hidden">
              {t.foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={t.foto}
                  alt={`Columpio tono ${t.nombre}`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center"
                  style={{ background: t.swatch }}
                >
                  <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-foreground/70">
                    foto próximamente
                  </span>
                </div>
              )}
              {t.agotado && (
                <span className="absolute left-3 top-3 rounded-full bg-foreground/80 px-3 py-1 text-xs font-semibold text-white">
                  Agotado
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 px-4 py-3.5">
              <span className="font-serif text-lg font-semibold">{t.nombre}</span>
              {!t.agotado && (
                <a
                  href={`https://wa.me/${WSP}?text=${encodeURIComponent(
                    `Hola! Quiero el columpio en el tono ${t.nombre} 🤍`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-rosa-deep px-4 py-1.5 text-sm font-semibold text-white transition-transform hover:scale-105"
                >
                  Lo quiero
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        ¿No ves tu color favorito? Escríbenos y te contamos qué tonos hay disponibles.
      </p>
    </section>
  );
}
