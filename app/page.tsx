/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { cargarCatalogo, precioColumpios } from "@/lib/catalogo-servidor";
import { DESPACHO_NACIONAL, formatoCLP, PRECIO_COLUMPIO } from "@/lib/producto";
import { getArticulos } from "@/lib/articulos";
import { ArrowRight, Instagram, Heart, Moon, Scissors } from "lucide-react";

export const dynamic = "force-dynamic";

const css = `
body:has(.cadm-redesign){--background:#fbf5eb;--surface:#fffaf4;--foreground:#392733;--muted:#75616a;--line:#decfcb;--pink:#864f72;--pink-dark:#693a58;--pink-light:#eddae2;--sky-light:#e9deea;--butter:#d8b477;--gradient-hero:linear-gradient(135deg,#fbf5eb,#e9deea);--sticker:3px 3px 0 #39273327}
body:has(.cadm-redesign)>header{border-bottom:1px solid #decfcb;background:#fbf5ebf5}
body:has(.cadm-redesign)>header .font-display{font-family:Georgia,serif;font-weight:600}
body:has(.cadm-redesign)>footer{margin-top:0}
.cadm-redesign{background:#fbf5eb;color:#392733;overflow:hidden}
.cadm-redesign h1,.cadm-redesign h2,.cadm-redesign h3{font-family:Georgia,'Times New Roman',serif;font-weight:500;letter-spacing:-.045em}
.cadm-redesign .wrap{width:min(1152px,100% - 40px);margin-inline:auto}
.cadm-redesign .eyeline{font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#754363}
.cadm-redesign .cta{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:48px;padding:12px 24px;background:#532e50;color:#fffaf4;border:1px solid #532e50;border-radius:5px;font-weight:800;line-height:1.3;transition:background .2s}
.cadm-redesign .cta:hover{background:#754363}
.cadm-redesign .cta.secondary{background:transparent;color:#532e50}
.cadm-redesign .cta.secondary:hover{background:#eddae2}
.cadm-redesign .hero{padding:64px 0 70px;background:linear-gradient(100deg,#fbf5eb 0%,#f5e8e1 100%);border-bottom:1px solid #d9c9bc}
.cadm-redesign .hero-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.9fr);gap:72px;align-items:center}
.cadm-redesign .hero h1{font-size:clamp(48px,6.9vw,96px);line-height:.97;margin:17px 0 24px;max-width:640px}
.cadm-redesign .hero h1 em{font-weight:400;color:#754363}
.cadm-redesign p{line-height:1.65}
.cadm-redesign .hero p.lead{font-size:18px;max-width:470px;color:#5e4655}
.cadm-redesign .actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.cadm-redesign .hero-art{position:relative;isolation:isolate;padding:13px 13px 39px;background:#fefaf3;border:1px solid #baa4a8;box-shadow:8px 8px 0 #532e501b;transform:rotate(1.5deg);margin:10px 8px 10px 0}
.cadm-redesign .hero-art img{width:100%;height:clamp(300px,35vw,445px);display:block;object-fit:cover;object-position:center 47%;border:1px solid #cbb7b7}
.cadm-redesign .hero-art figcaption{margin-top:11px;text-align:center;font:italic 17px Georgia,serif;color:#754363}
.cadm-redesign .moon{position:absolute;top:-17px;right:-10px;display:grid;place-items:center;width:70px;height:70px;border-radius:50%;background:#532e50;color:#f3d49a;border:3px double #d8b477;transform:rotate(-12deg)}
.cadm-redesign .trust{padding:16px 20px;background:#532e50;color:#fff6e9;display:flex;justify-content:center;gap:12px 40px;flex-wrap:wrap;font-size:13px;font-weight:700;text-align:center}
.cadm-redesign .section{padding:76px 0}
.cadm-redesign .section-heading{font-size:clamp(34px,4vw,56px);line-height:1.05;margin:8px 0 14px}
.cadm-redesign .cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin-top:30px}
.cadm-redesign .product{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1fr);border:1px solid #cfbdb9;background:#fffaf4;min-width:0;overflow:hidden}
.cadm-redesign .product>img{width:100%;height:100%;min-height:260px;max-height:300px;object-fit:cover}
.cadm-redesign .product .info{padding:24px;align-self:center}
.cadm-redesign .product h3{font-size:32px;line-height:1.05;margin:7px 0 12px}
.cadm-redesign .product p{font-size:15px;color:#66525d}
.cadm-redesign .text-link{display:inline-flex;align-items:center;gap:7px;color:#693a58;font-size:15px;font-weight:800;text-decoration:underline;text-underline-offset:4px;margin-top:14px}
.cadm-redesign .workshop{background:#e9deea;border-block:1px solid #d3c1cf}
.cadm-redesign .split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:54px;align-items:center}
.cadm-redesign .workshop img{width:100%;height:350px;object-fit:cover;border:8px solid #fffaf4;outline:1px solid #bba4b7}
.cadm-redesign .articles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:25px}
.cadm-redesign .article{border-top:3px solid #754363;border-left:1px solid #decfcb;border-right:1px solid #decfcb;border-bottom:1px solid #decfcb;padding:24px;background:#fffaf4}
.cadm-redesign .article h3{font-size:25px;line-height:1.15;margin:10px 0}
.cadm-redesign .community{background:#532e50;color:#fff6eb;text-align:center;padding:65px 0}
.cadm-redesign .community .eyeline{color:#e2bd91}
.cadm-redesign .community .cta{background:#fff6eb;color:#532e50}
@media(max-width:900px){.cadm-redesign .hero-grid{gap:35px}.cadm-redesign .product{grid-template-columns:1fr}.cadm-redesign .product>img{height:230px;min-height:0}.cadm-redesign .split{gap:25px}}
@media(max-width:640px){.cadm-redesign .wrap{width:calc(100% - 36px)}.cadm-redesign .hero{padding:40px 0 36px}.cadm-redesign .hero-grid,.cadm-redesign .split,.cadm-redesign .articles{grid-template-columns:1fr;gap:25px}.cadm-redesign .hero h1{font-size:clamp(43px,11vw,64px);margin:13px 0 17px}.cadm-redesign .hero p.lead{font-size:16px}.cadm-redesign .actions{margin-top:23px}.cadm-redesign .actions .cta{flex:1 1 155px}.cadm-redesign .hero-art{margin:4px 6px 7px 0}.cadm-redesign .hero-art img{height:285px}.cadm-redesign .section{padding:42px 0}.cadm-redesign .cards{grid-template-columns:1fr;gap:16px}.cadm-redesign .product{grid-template-columns:42% minmax(0,1fr)}.cadm-redesign .product>img{height:100%;max-height:260px;min-height:200px}.cadm-redesign .product .info{padding:15px}.cadm-redesign .product h3{font-size:25px}.cadm-redesign .workshop img{height:260px}.cadm-redesign .trust{gap:4px 15px}.cadm-redesign .community{padding:45px 0}}
`;

export default async function Home() {
  const catalogo = await cargarCatalogo();
  const precio = precioColumpios(catalogo, PRECIO_COLUMPIO);
  const articulos = getArticulos().slice(0,3);
  const promo = catalogo?.promocionActiva && catalogo.mensajePromocional;
  return (
    <div className="cadm-redesign">
      <style>{css}</style>
      {promo && <div className="bg-[#e9deea] px-5 py-2.5 text-center text-sm font-bold text-[#532e50]">{promo}</div>}
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyeline">Maternidad real · Artesanía del sur</p>
            <h1>Crecer entre <em>pequeñas</em> aventuras.</h1>
            <p className="lead">Un lugar para las infancias curiosas y las mamás de verdad. Columpios acolchados, creaciones hechas a mano y un poquito de magia en lo cotidiano.</p>
            <div className="actions">
              <Link href="/producto" className="cta">Ver columpios <ArrowRight size={17}/></Link>
              <a href="#comunidad" className="cta secondary">Nuestra comunidad</a>
            </div>
          </div>
          <figure className="hero-art">
            <img src="/catalogo/fauna-chilena/principal.jpg" alt="Columpio artesanal de tela con estampado de fauna chilena"/>
            <span className="moon" aria-hidden="true"><Moon size={31}/></span>
            <figcaption>Hecho a mano, en el sur de Chile.</figcaption>
          </figure>
        </div>
      </section>
      <div className="trust"><span>Confeccionado en La Unión</span><span>Despacho nacional de una unidad: {formatoCLP(catalogo?.despacho ?? DESPACHO_NACIONAL)}</span><span>Entrega gratis en La Unión</span></div>
      <section id="tienda" className="section">
        <div className="wrap">
          <p className="eyeline">Del taller a tu casa</p>
          <h2 className="section-heading">Pequeños tesoros hechos a mano</h2>
          <div className="cards">
            <article className="product">
              <img src="/catalogo/dinosaurios/principal.jpg" alt="Columpio de tela estampada de dinosaurios"/>
              <div className="info"><p className="eyeline">Columpios</p><h3>Un abrazo para sus juegos</h3><p>Totalmente acolchados, hechos a mano.</p><strong className="block mt-3 text-[#532e50] text-lg">{formatoCLP(precio)}</strong><Link className="text-link" href="/producto">Explorar diseños <ArrowRight size={15}/></Link></div>
            </article>
            <article className="product">
              <div className="flex min-h-[200px] items-center justify-center bg-[#e9deea] text-[#754363]" aria-hidden="true"><Scissors size={68} strokeWidth={1}/></div>
              <div className="info"><p className="eyeline">En preparación</p><h3>Delantales y textiles</h3><p>Nuevas creaciones del taller para compartir momentos en familia.</p><a className="text-link" href="https://instagram.com/conamordemama_sur" target="_blank" rel="noopener noreferrer">Ver novedades <ArrowRight size={15}/></a></div>
            </article>
          </div>
        </div>
      </section>
      <section className="section workshop">
        <div className="wrap split">
          <img src="/fotos/IMG_20240724_102350_802.jpg" alt="Detalle de la confección de un columpio de Con Amor de Mamá"/>
          <div><p className="eyeline">Nuestro taller</p><h2 className="section-heading">Entre telas, puntadas y cariño.</h2><p className="text-[#5e4655]">Cada columpio lo confecciono aquí, en La Unión, desde la preparación de la madera hasta la última costura. Creamos piezas para disfrutar las pequeñas historias de cada familia.</p><Link className="text-link" href="/producto">Conocer el columpio <ArrowRight size={15}/></Link></div>
        </div>
      </section>
      <section className="section">
        <div className="wrap"><p className="eyeline">Maternidad sin filtros</p><h2 className="section-heading">Un rincón para aprender y compartir.</h2><p className="text-[#66525d]">Historias, conversaciones y recursos para acompañarnos en la crianza.</p>
          <div className="articles">{articulos.map(a=><Link href={`/articulos/${a.slug}`} className="article" key={a.slug}><p className="eyeline">{a.categoria}</p><h3>{a.titulo}</h3><p className="text-sm text-[#66525d]">{a.resumen}</p><span className="text-link">Leer artículo <ArrowRight size={15}/></span></Link>)}</div>
          <Link className="text-link" href="/articulos">Ver todos los artículos <ArrowRight size={15}/></Link>
        </div>
      </section>
      <section id="comunidad" className="community">
        <div className="wrap"><Heart size={24} className="mx-auto mb-4 text-[#e2bd91]"/><p className="eyeline">Con amor y un poco de humor</p><h2 className="section-heading">Nos encontramos en Instagram.</h2><p className="mx-auto max-w-xl mb-7 text-[#f4e3df]">Maternidad cotidiana, recetas, costura y creaciones del taller. Para consultas y propuestas de colaboración, escríbeme.</p><div className="flex flex-wrap justify-center gap-3"><a className="cta" href="https://instagram.com/conamordemama_sur" target="_blank" rel="noopener noreferrer"><Instagram size={18}/> Seguir en Instagram</a><a className="cta" href="https://wa.me/56937661841" target="_blank" rel="noopener noreferrer">Contacto por WhatsApp</a></div></div>
      </section>
    </div>
  );
}
