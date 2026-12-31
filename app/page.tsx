/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Camera, Heart } from "lucide-react";
import { cargarCatalogo } from "@/lib/catalogo-servidor";
import { catalogoConFotos } from "@/lib/fotos-catalogo";
import { formatoCLP, textoDespacho } from "@/lib/producto";
import { getArticulos } from "@/lib/articulos";

export const dynamic = "force-dynamic";

function Star() {
  return (
    <svg aria-hidden="true" viewBox="0 0 22 26">
      <path
        fill="currentColor"
        d="M11 0C10 9 8 12 0 13c8 1 10 3 11 13 1-10 3-12 11-13-8-1-10-4-11-13Z"
      />
    </svg>
  );
}

export default async function Home() {
  const catalogo = await cargarCatalogo();
  const destacados = new Set(catalogo?.productosDestacados);
  const productos = (catalogo?.productos ?? catalogoConFotos()).filter(
    (p) => p.categoria === "columpios",
  );
  const seleccion = [
    ...productos.filter((p) => destacados.has(p.sku)),
    ...productos.filter((p) => !destacados.has(p.sku)),
  ].slice(0, 3);
  const articulos = getArticulos().slice(0, 3);
  const promo = catalogo?.promocionActiva && catalogo.mensajePromocional;
  return (
    <div className="atelier">
      {promo && <div className="promotion">{promo}</div>}
      <section className="hero">
        <div className="stage">
          <div className="words">
            <div className="tag">
              <Star />
              Hechos a mano en La Unión
              <Star />
            </div>
            <h1>
              Columpios
              <br />
              que <em>abrazan</em>
            </h1>
            <p>Los coso y acolcho uno a uno en mi taller del sur de Chile.</p>
            <Link className="primary" href="/tienda">
              Ver columpios <ArrowRight />
            </Link>
          </div>
          <div className="art">
            <Image
              preload
              unoptimized
              src="/identidad/taller-de-luna.webp"
              width={1536}
              height={1024}
              alt="La mamá cose mientras un pajarito naranja le roba el hilo."
            />
          </div>
        </div>
      </section>
      <section id="tienda" className="shop">
        <div className="heading">
          <Star />
          <h2>Elige tu estampado</h2>
          <Star />
        </div>
        <div className="gallery">
          {seleccion.map((p) => {
            const estado = catalogo?.productos.find(
              (item) => item.sku === p.sku,
            )?.estado;
            return (
              <article key={p.sku}>
                <Link href={"/tienda#modelo-" + p.sku}>
                  <div className="prod">
                    {p.fotos[0] ? (
                      <img src={p.fotos[0]} alt={"Columpio " + p.nombre} />
                    ) : (
                      "Fotografía pendiente"
                    )}
                  </div>
                  <div className="info">
                    <h3>{p.nombre}</h3>
                    <b>{formatoCLP(p.precio)}</b>
                  </div>
                  {estado !== "disponible" && (
                    <small>
                      {estado === "agotado"
                        ? "Agotado"
                        : "Disponibilidad por confirmar"}
                    </small>
                  )}
                </Link>
              </article>
            );
          })}
        </div>
        {!seleccion.length && <p>Aún no hay columpios publicados.</p>}
        <Link className="all" href="/tienda">
          Ver todos los diseños <ArrowRight />
        </Link>
        <p className="mt-5 text-sm">{textoDespacho(catalogo?.despacho)}</p>
      </section>
      <section className="book" id="cuentos">
        <Image
          unoptimized
          width={1152}
          height={768}
          src="/identidad/hora-del-cuento.webp"
          alt="Mamá y su hijo leen mientras el pajarito duerme sobre el libro."
        />
        <div>
          <span className="tag">
            <Star />
            Libros y cuentos
          </span>
          <h2>
            ¿Uno más <em>y a dormir?</em>
          </h2>
          <p>Tres libros para colorear y siete cuentos botánicos para leer en familia.</p>
          <Link href="/libros#descargas" className="primary">
            Descargar libros gratis <ArrowRight />
          </Link>
        </div>
      </section>
      <section id="taller" className="section workshop">
        <div className="wrap split">
          <img
            src="/fotos/IMG_20240724_102350_802.jpg"
            alt="Bebé en un columpio del taller"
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
            <h3 className="mt-6 text-2xl">
              Delantales y textiles en preparación
            </h3>
            <a
              className="text-link"
              href="https://instagram.com/conamordemama_sur"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver novedades <ArrowRight size={15} />
            </a>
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
