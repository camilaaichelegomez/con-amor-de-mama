/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { cargarCatalogo, precioColumpios } from "@/lib/catalogo-servidor";
import { DESPACHO_NACIONAL, formatoCLP, PRECIO_COLUMPIO } from "@/lib/producto";
import { getArticulos } from "@/lib/articulos";
import { ArrowRight, Camera, Heart } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Home() {
  const catalogo = await cargarCatalogo();
  const precio = precioColumpios(catalogo, PRECIO_COLUMPIO);
  const articulos = getArticulos().slice(0, 3);
  const promo = catalogo?.promocionActiva && catalogo.mensajePromocional;
  return (
    <div className="cadm-redesign">
      {promo && (
        <div className="bg-[#e9deea] px-5 py-2.5 text-center text-sm font-bold text-[#532e50]">
          {promo}
        </div>
      )}
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyeline">Maternidad real · Artesanía del sur</p>
            <h1>
              Pequeñas <em>aventuras</em>
              <br />
              en familia.
            </h1>
            <p className="lead">
              Columpios hechos a mano y cuentos para leer en familia. Para las
              mamás que hacen magia con una mano y recalientan el café con la
              otra.
            </p>
            <div className="actions">
              <Link href="/tienda" className="cta">
                Ver tienda <ArrowRight size={17} />
              </Link>
              <a href="/libros" className="cta secondary">
                Libros y cuentos
              </a>
            </div>
          </div>
        </div>
      </section>
      <div className="trust">
        <span>Confeccionado en La Unión</span>
        <span>
          Despacho nacional de una unidad:{" "}
          {formatoCLP(catalogo?.despacho ?? DESPACHO_NACIONAL)}
        </span>
        <span>Entrega gratis en La Unión</span>
      </div>
      <section id="tienda" className="section">
        <div className="wrap">
          <p className="eyeline">Del taller a tu casa</p>
          <h2 className="section-heading">Pequeños tesoros hechos a mano</h2>
          <div className="cards">
            <article className="product">
              <img
                src="/catalogo/dinosaurios/principal.jpg"
                alt="Columpio de tela estampada de dinosaurios"
              />
              <div className="info">
                <p className="eyeline">Columpios</p>
                <h3>Un abrazo para sus juegos</h3>
                <p>Totalmente acolchados, hechos a mano.</p>
                <strong className="block mt-3 text-[#532e50] text-lg">
                  {formatoCLP(precio)}
                </strong>
                <Link className="text-link" href="/tienda">
                  Explorar diseños <ArrowRight size={15} />
                </Link>
              </div>
            </article>
            <article className="product">
              <div className="sewing" aria-hidden="true" />
              <div className="info">
                <p className="eyeline">En preparación</p>
                <h3>Delantales y textiles</h3>
                <p>
                  Nuevas creaciones del taller para compartir momentos en
                  familia.
                </p>
                <a
                  className="text-link"
                  href="https://instagram.com/conamordemama_sur"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ver novedades <ArrowRight size={15} />
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section id="taller" className="section workshop">
        <div className="wrap split">
          <img
            src="/fotos/IMG_20240724_102350_802.jpg"
            alt="Detalle de la confección de un columpio de Con Amor de Mamá"
          />
          <div>
            <p className="eyeline">Nuestro taller</p>
            <h2 className="section-heading">Entre telas, puntadas y cariño.</h2>
            <p className="text-[#5e4655]">
              Cada columpio lo confecciono aquí, en La Unión, desde la
              preparación de la madera hasta la última costura. Creamos piezas
              para disfrutar las pequeñas historias de cada familia.
            </p>
            <Link className="text-link" href="/producto">
              Conocer el columpio <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <p className="eyeline">Maternidad sin filtros</p>
          <h2 className="section-heading">
            Un rincón para aprender y compartir.
          </h2>
          <p className="text-[#66525d]">
            Historias, conversaciones y recursos para acompañarnos en la
            crianza.
          </p>
          <div className="articles">
            {articulos.map((a) => (
              <Link
                href={`/articulos/${a.slug}`}
                className="article"
                key={a.slug}
              >
                <p className="eyeline">{a.categoria}</p>
                <h3>{a.titulo}</h3>
                <p className="text-sm text-[#66525d]">{a.resumen}</p>
                <span className="text-link">
                  Leer artículo <ArrowRight size={15} />
                </span>
              </Link>
            ))}
          </div>
          <Link className="text-link" href="/articulos">
            Ver todos los artículos <ArrowRight size={15} />
          </Link>
        </div>
      </section>
      <section id="comunidad" className="community">
        <div className="wrap">
          <Heart size={24} className="mx-auto mb-4 text-[#e2bd91]" />
          <p className="eyeline">Con amor y un poco de humor</p>
          <h2 className="section-heading">Contacto y colaboraciones</h2>
          <p className="mx-auto max-w-xl mb-7 text-[#f4e3df]">
            Maternidad cotidiana, recetas, costura y creaciones del taller. Para
            consultas y propuestas de colaboración, escríbeme.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              className="cta"
              href="https://instagram.com/conamordemama_sur"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Camera size={18} /> Seguir en Instagram
            </a>
            <a
              className="cta"
              href="https://wa.me/56937661841"
              target="_blank"
              rel="noopener noreferrer"
            >
              Contacto por WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
