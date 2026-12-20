type Variante = "cuento" | "boutique" | "artesanal";

const contenido = {
  cuento: {
    etiqueta: "Propuesta 01 · Cuento infantil ilustrado",
    titulo: "Pequeñas aventuras que empiezan en casa",
    texto: "Un rincón de juego hecho a mano para acompañar los primeros descubrimientos.",
    foto: "/catalogo/dinosaurios/principal.jpg",
    alt: "Columpio de dinosaurios hecho a mano",
  },
  boutique: {
    etiqueta: "Propuesta 02 · Boutique infantil artística",
    titulo: "Diseño para jugar, color para recordar",
    texto: "Piezas textiles únicas, seleccionadas con ojo de autora para una infancia con carácter.",
    foto: "/catalogo/unicornios-pastel/principal.jpg",
    alt: "Columpio de unicornios hecho a mano",
  },
  artesanal: {
    etiqueta: "Propuesta 03 · Artesanal contemporánea",
    titulo: "Una pieza de autor para el comienzo",
    texto: "Confección local, materiales nobles y una forma serena de cuidar cada detalle.",
    foto: "/catalogo/fauna-chilena/principal.jpg",
    alt: "Columpio de fauna chilena hecho a mano",
  },
} as const;

export default function PropuestaHero({ variante }: { variante: Variante }) {
  const item = contenido[variante];

  if (variante === "cuento") {
    return (
      <section className="relative min-h-[680px] overflow-hidden bg-[#dff1f5] px-6 py-10 text-[#293d54] md:px-12">
        <div className="absolute -left-20 top-24 h-72 w-72 rounded-full bg-[#ffd3dc] opacity-80" />
        <div className="absolute right-[-8rem] top-[-5rem] h-80 w-80 rounded-full border-[24px] border-[#f6c76a] opacity-80" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[.9fr_1.1fr]">
          <div className="relative z-10 md:pl-8">
            <p className="font-display text-lg font-semibold text-[#de5d78]">{item.etiqueta}</p>
            <div className="mt-5 inline-block -rotate-2 rounded-[45%_55%_48%_52%] border-4 border-[#293d54] bg-[#fff7e9] px-5 py-2 font-display text-xl shadow-[5px_5px_0_#293d54]">Con Amor de Mamá</div>
            <h1 className="mt-8 max-w-xl font-display text-5xl leading-[.98] md:text-7xl">{item.titulo}</h1>
            <p className="mt-6 max-w-md text-xl font-semibold leading-relaxed">{item.texto}</p>
            <button className="mt-8 rounded-full border-3 border-[#293d54] bg-[#de5d78] px-7 py-4 font-display text-lg text-white shadow-[5px_5px_0_#293d54]">Explorar la historia</button>
            <p className="mt-7 text-sm font-bold uppercase tracking-[.18em] text-[#527f8d]">Hecho a mano en el sur de Chile</p>
          </div>
          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="absolute -inset-4 rotate-3 rounded-[48%_52%_45%_55%] border-4 border-[#293d54] bg-[#f6c76a]" />
            <div className="relative rotate-[-2deg] rounded-[44%_56%_52%_48%] border-4 border-[#293d54] bg-white p-3 shadow-[8px_8px_0_#293d54]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.foto} alt={item.alt} className="h-[440px] w-full rounded-[40%_60%_48%_52%] object-cover" />
            </div>
            <span className="absolute -bottom-5 -left-5 rotate-[-8deg] rounded-full border-3 border-[#293d54] bg-[#b9dfbd] px-4 py-3 font-display text-lg">¡A jugar!</span>
          </div>
        </div>
      </section>
    );
  }

  if (variante === "boutique") {
    return (
      <section className="min-h-[680px] overflow-hidden bg-[#f4eee5] px-5 py-8 text-[#18243a] md:px-12">
        <div className="mx-auto max-w-6xl border-y-2 border-[#18243a]">
          <div className="flex items-center justify-between border-b-2 border-[#18243a] py-4 text-xs font-black uppercase tracking-[.2em]">
            <span>{item.etiqueta}</span><span>Edición artesanal · 2026</span>
          </div>
          <div className="grid items-stretch md:grid-cols-[1.05fr_.95fr]">
            <div className="flex flex-col justify-center border-b-2 border-[#18243a] py-14 pr-6 md:border-b-0 md:border-r-2 md:py-20 md:pr-14">
              <p className="font-display text-2xl text-[#ef5b69]">CON AMOR / DE MAMÁ</p>
              <h1 className="mt-7 max-w-xl break-words font-display text-4xl uppercase leading-[.9] tracking-[-.04em] sm:text-5xl md:text-8xl">{item.titulo}</h1>
              <p className="mt-8 max-w-md text-lg font-bold leading-relaxed">{item.texto}</p>
              <div className="mt-10 flex items-center gap-4"><button className="rounded-none bg-[#ef5b69] px-7 py-4 font-black uppercase tracking-wider text-white">Ver colección</button><span className="text-3xl">↗</span></div>
            </div>
            <div className="relative flex items-center justify-center bg-[#ffcf3f] p-8 md:p-14">
              <div className="absolute left-7 top-7 font-display text-6xl text-[#ef5b69]">✳</div>
              <div className="absolute bottom-8 right-8 h-20 w-20 rounded-full border-4 border-[#18243a]" />
              <div className="w-full border-4 border-[#18243a] bg-white p-3 shadow-[12px_12px_0_#18243a]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.foto} alt={item.alt} className="h-[430px] w-full object-cover" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 border-t-2 border-[#18243a] text-center text-xs font-black uppercase tracking-[.16em]"><span className="border-r-2 border-[#18243a] py-4">Hecho localmente</span><span className="border-r-2 border-[#18243a] py-4">Piezas únicas</span><span className="py-4">Diseño para durar</span></div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[680px] overflow-hidden bg-[#e8eee8] px-6 py-12 text-[#233b3d] md:px-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between gap-5 border-b border-[#233b3d]/40 pb-5"><div><p className="text-xs font-black uppercase tracking-[.24em] text-[#bd654f]">{item.etiqueta}</p><p className="mt-3 font-display text-2xl">con amor de mamá<span className="text-[#bd654f]">.</span></p></div><span className="hidden text-sm font-bold md:block">Objeto textil · Serie pequeña</span></div>
        <div className="grid items-center gap-12 py-12 md:grid-cols-[1fr_1.15fr] md:gap-20">
          <div className="order-2 min-w-0 md:order-1"><div className="mb-8 h-px w-20 bg-[#bd654f]" /><h1 className="max-w-xl break-words font-display text-4xl leading-[.98] sm:text-5xl md:text-7xl">{item.titulo}</h1><p className="mt-7 max-w-md text-xl leading-relaxed text-[#233b3d]/75">{item.texto}</p><button className="mt-9 border border-[#233b3d] bg-[#bd654f] px-7 py-4 font-bold text-white transition hover:bg-[#233b3d]">Conocer la pieza <span className="ml-5">→</span></button><p className="mt-10 max-w-sm border-l-2 border-[#bd654f] pl-4 text-sm font-bold leading-relaxed">Una propuesta pensada para sentirse cercana: fotografía real, composición honesta y detalles que hablan de oficio.</p></div>
          <div className="order-1 md:order-2"><div className="relative ml-auto max-w-[540px] pl-5 pt-5"><div className="absolute left-0 top-0 h-full w-full border border-[#bd654f]" /><div className="relative bg-[#d3ddd1] p-4"><div className="overflow-hidden bg-white p-3"><img src={item.foto} alt={item.alt} className="h-[440px] w-full object-cover" /></div><span className="absolute -bottom-4 -right-3 bg-[#e8eee8] px-3 py-2 text-xs font-black uppercase tracking-widest">Serie 01 / 03</span></div></div></div>
        </div>
      </div>
    </section>
  );
}
