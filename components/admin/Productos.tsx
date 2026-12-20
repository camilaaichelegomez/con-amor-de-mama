"use client";

import { useState, type FormEvent } from "react";
import { formatoCLP, PRECIO_COLUMPIO } from "@/lib/producto";
import { ESTADOS, boton, campo, tarjeta, type Categoria, type Ejecutar, type Producto } from "./datos";
import FotosProducto from "./FotosProducto";
import StockProducto from "./StockProducto";

interface VarianteEditable {sku:string|null;nombre:string;precio:string;promocion:string;activa:boolean}
const nueva = (): VarianteEditable => ({sku:null,nombre:"Única",precio:String(PRECIO_COLUMPIO),promocion:"",activa:true});

function Editor({ producto, categorias, ejecutar, seleccionar }: {
  producto?:Producto; categorias:Categoria[]; ejecutar:Ejecutar; seleccionar:(id:string)=>void;
}) {
  const [nombre,setNombre] = useState(producto?.nombre ?? "");
  const [descripcion,setDescripcion] = useState(producto?.descripcion ?? "");
  const [tipo,setTipo] = useState<Producto["tipo"]>(producto?.tipo ?? "producto");
  const [autor,setAutor] = useState(producto?.autor ?? "");
  const [publico,setPublico] = useState(producto?.publico_recomendado ?? "");
  const [paginas,setPaginas] = useState((producto?.paginas_muestra ?? []).join("\n"));
  const [formato,setFormato] = useState(producto?.formato ?? "");
  const [amazon,setAmazon] = useState(producto?.amazon_url ?? "");
  const [ventaDirecta,setVentaDirecta] = useState(producto?.venta_directa ?? false);
  const [categoria,setCategoria] = useState(producto?.categoria ?? categorias[0]?.slug ?? "");
  const [categoriaNueva,setCategoriaNueva] = useState("");
  const [estado,setEstado] = useState<Producto["estado"]>(producto?.estado ?? "borrador");
  const [variantes,setVariantes] = useState<VarianteEditable[]>(() => producto?.variantes.map((v) => ({
    sku:v.sku,nombre:v.nombre,precio:String(v.precio),promocion:v.promocion===null ? "" : String(v.promocion),activa:v.activa,
  })) ?? [nueva()]);
  const [ocupado,setOcupado] = useState(false);

  function editar(indice:number, cambios:Partial<VarianteEditable>) {
    setVariantes((anteriores) => anteriores.map((v,i) => i===indice ? {...v,...cambios} : v));
  }

  async function guardar(evento:FormEvent) {
    evento.preventDefault();
    const publicar = (evento.nativeEvent as SubmitEvent).submitter?.getAttribute("value")==="publicar";
    const estadoGuardado = publicar ? "activo" : producto ? estado : "borrador";
    const esNueva = categoria === "nueva";
    const categoriaNombre = esNueva ? categoriaNueva.trim() : categorias.find((c) => c.slug===categoria)?.nombre;
    const slug = esNueva ? categoriaNueva.trim().normalize("NFD").replace(/\p{M}/gu,"")
      .toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60) : categoria;
    setOcupado(true);
    const resultado = await ejecutar({accion:"producto",producto:{
      id:producto?.id ?? null,nombre:nombre.trim(),descripcion,tipo,autor:autor.trim(),publico_recomendado:publico.trim(),
      paginas_muestra:paginas.split("\n").map((pagina)=>pagina.trim()).filter(Boolean),formato:formato.trim(),amazon_url:amazon.trim(),venta_directa:ventaDirecta,
      categoria:slug,categoriaNombre,estado:estadoGuardado,
      variantes:variantes.map((v) => ({...v,precio:Number(v.precio),promocion:v.promocion ? Number(v.promocion) : null})),
    }},publicar ? "Producto publicado." : producto ? "Producto guardado." : "Borrador guardado.");
    setOcupado(false);
    if (typeof resultado?.id === "string") seleccionar(resultado.id);
  }

  return (
    <form onSubmit={guardar} className={tarjeta+" grid gap-4"}>
      <h2 className="font-display text-2xl font-semibold">{producto ? "Editar producto" : "Crear producto"}</h2>
      <fieldset disabled={ocupado} className="grid min-w-0 gap-3">
        <label className="grid gap-1 font-semibold">Nombre<input className={campo} required maxLength={120} value={nombre} onChange={(e)=>setNombre(e.target.value)}/></label>
        <label className="grid gap-1 font-semibold">Descripción<textarea className={campo} rows={3} maxLength={3000} value={descripcion} onChange={(e)=>setDescripcion(e.target.value)}/></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 font-semibold">Categoría<select aria-label="Categoría" className={campo} value={categoria} onChange={(e)=>setCategoria(e.target.value)}>
            {categorias.map((c)=><option key={c.slug} value={c.slug}>{c.nombre}</option>)}
            <option value="nueva">Crear categoría</option>
          </select></label>
          {producto && <label className="grid gap-1 font-semibold">Publicación<select aria-label="Publicación" className={campo} value={estado} onChange={(e)=>setEstado(e.target.value as Producto["estado"])}>
            {Object.entries(ESTADOS).map(([id,label])=><option key={id} value={id}>{label}</option>)}
          </select></label>}
        </div>
        {categoria==="nueva" && <label className="grid gap-1 font-semibold">Nombre de la categoría<input className={campo} required maxLength={70} value={categoriaNueva} onChange={(e)=>setCategoriaNueva(e.target.value)}/></label>}
        <label className="grid gap-1 font-semibold">Tipo de contenido<select aria-label="Tipo de contenido" className={campo} value={tipo} onChange={(e)=>setTipo(e.target.value as Producto["tipo"])}><option value="producto">Producto infantil</option><option value="libro">Libro o cuento</option></select></label>
        {tipo === "libro" && <fieldset className="grid gap-3 rounded-xl border border-pink-light bg-pink-light/30 p-3"><legend className="px-1 font-display text-xl font-semibold">Ficha editorial</legend>
          <label className="grid gap-1 font-semibold">Autoría<input className={campo} maxLength={240} value={autor} onChange={(e)=>setAutor(e.target.value)} placeholder="Autora, autor o colectivo" /></label>
          <label className="grid gap-1 font-semibold">Público recomendado<input className={campo} maxLength={240} value={publico} onChange={(e)=>setPublico(e.target.value)} placeholder="Ej. Primera infancia, 3 a 6 años" /></label>
          <div className="grid gap-3 sm:grid-cols-2"><label className="grid gap-1 font-semibold">Formato<input className={campo} maxLength={80} value={formato} onChange={(e)=>setFormato(e.target.value)} placeholder="Físico, digital o ambos" /></label><label className="grid gap-1 font-semibold">Enlace Amazon<input className={campo} type="url" maxLength={1000} value={amazon} onChange={(e)=>setAmazon(e.target.value)} placeholder="https://www.amazon..." /></label></div>
          <label className="grid gap-1 font-semibold">Páginas de muestra<span className="text-sm font-normal text-muted">Una URL o ruta por línea. Déjalo vacío si aún no hay muestras.</span><textarea className={campo} rows={3} value={paginas} onChange={(e)=>setPaginas(e.target.value)} /></label>
          <label className="inline-flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" checked={ventaDirecta} onChange={(e)=>setVentaDirecta(e.target.checked)} /> Permitir venta directa cuando esté configurada</label>
        </fieldset>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl font-semibold">Variantes y precios</h3>
          <button type="button" className={boton} disabled={variantes.length>=30}
            onClick={()=>setVariantes((prev)=>[...prev,{...nueva(),nombre:""}])}>Agregar variante</button>
        </div>
        {variantes.map((v,i) => (
          <div key={v.sku ?? i} className="grid min-w-0 gap-2 rounded-xl border border-line bg-[#fff8f4] p-3">
            <label className="grid gap-1 text-sm font-semibold">Nombre de variante<input className={campo} required maxLength={100} value={v.nombre} onChange={(e)=>editar(i,{nombre:e.target.value})}/></label>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-semibold">Precio regular (CLP)<input className={campo} type="number" min={1} max={10_000_000} inputMode="numeric" required value={v.precio} onChange={(e)=>editar(i,{precio:e.target.value})}/></label>
              <label className="grid gap-1 text-sm font-semibold">Precio promocional (CLP)<input className={campo} type="number" min={1} max={Math.max(1,Number(v.precio)-1)} inputMode="numeric" value={v.promocion} onChange={(e)=>editar(i,{promocion:e.target.value})}/></label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={v.activa} onChange={(e)=>editar(i,{activa:e.target.checked})}/> Variante habilitada
              </label>
              {!v.sku && variantes.length>1 && <button className={boton} type="button" onClick={()=>setVariantes((prev)=>prev.filter((_,j)=>j!==i))}>Quitar variante nueva</button>}
            </div>
          </div>
        ))}
        {!producto && <p className="text-sm text-muted">Guarda primero el borrador. Después podrás agregar fotos y stock.</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          <button type="submit" value="guardar" className="btn-primary min-h-12 w-full">{ocupado ? "Guardando…" : producto ? "Guardar producto" : "Guardar borrador"}</button>
          {producto && producto.estado!=="activo" && <button type="submit" value="publicar" className="btn-secondary min-h-12 w-full">Publicar en la tienda</button>}
        </div>
      </fieldset>
    </form>
  );
}

export default function Productos({ productos, categorias, ejecutar, refrescar, aviso }: {
  productos:Producto[];categorias:Categoria[];ejecutar:Ejecutar;refrescar:()=>Promise<void>;aviso:(texto:string, error?:boolean)=>void;
}) {
  const [seleccion,seleccionar] = useState("nuevo");
  const [filtro,setFiltro] = useState("vigentes");
  const [busqueda,setBusqueda] = useState("");
  const producto = productos.find((p)=>p.id===seleccion);
  const visibles = productos.filter((p)=>(filtro==="todos" || (filtro==="vigentes" ? p.estado!=="archivado" : p.estado===filtro))
    && p.nombre.toLocaleLowerCase("es").includes(busqueda.trim().toLocaleLowerCase("es")));
  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
      <section className={tarjeta+" grid gap-3"}>
        <button type="button" className="btn-primary min-h-12" onClick={()=>seleccionar("nuevo")}>Crear producto</button>
        <details className="grid gap-3">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">Buscar o editar productos</summary>
          <div className="grid gap-3">
        <label className="grid gap-1 text-sm font-semibold">Buscar producto<input type="search" className={campo} value={busqueda} onChange={(e)=>setBusqueda(e.target.value)}/></label>
        <label className="grid gap-1 text-sm font-semibold">Filtrar por estado<select aria-label="Filtrar por estado" className={campo} value={filtro} onChange={(e)=>setFiltro(e.target.value)}>
          <option value="vigentes">Sin archivar</option><option value="todos">Todos</option>
          {Object.entries(ESTADOS).map(([id,label])=><option key={id} value={id}>{label}</option>)}
        </select></label>
        <ul className="grid max-h-[25rem] gap-2 overflow-y-auto">
          {visibles.map((p)=><li key={p.id}><button type="button" aria-pressed={p.id===seleccion}
            className="flex min-h-12 w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-2 text-left aria-pressed:border-pink-dark aria-pressed:bg-pink-light"
            onClick={()=>seleccionar(p.id)}>
            <span className="font-semibold">{p.nombre}</span>
            <span className="text-sm text-muted">{ESTADOS[p.estado]} · {formatoCLP(Math.min(...p.variantes.map((v)=>v.promocion ?? v.precio)))}</span>
          </button></li>)}
        </ul>
        {!visibles.length && <p className="text-sm text-muted">No hay productos con este filtro.</p>}
          </div>
        </details>
      </section>
      <div className="grid min-w-0 gap-4">
        {producto && <nav aria-label="Acciones del producto" className="flex flex-wrap gap-2">
          <a href="#fotos-producto" className={boton}>Fotos</a>
          <a href="#stock-producto" className={boton}>Stock</a>
          <a href="/producto#tonos" target="_blank" rel="noopener" className={boton}>Ver en la tienda</a>
        </nav>}
        <Editor key={producto ? producto.id+producto.actualizado : "nuevo"} producto={producto} categorias={categorias} ejecutar={ejecutar} seleccionar={seleccionar}/>
        {producto && <FotosProducto key={producto.id} producto={producto} ejecutar={ejecutar} refrescar={refrescar} aviso={aviso}/>}
        {producto && <StockProducto producto={producto} ejecutar={ejecutar}/>}
      </div>
    </div>
  );
}
