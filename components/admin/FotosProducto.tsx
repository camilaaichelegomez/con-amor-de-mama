"use client";

import { useState } from "react";
import { boton, respuesta, tarjeta, type Ejecutar, type Producto } from "./datos";

async function reducir(archivo:File):Promise<File> {
  if (archivo.size<=3_800_000) return archivo;
  const imagen = await createImageBitmap(archivo);
  try {
    const escala = Math.min(1,1800/Math.max(imagen.width,imagen.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.max(1,Math.round(imagen.width*escala));
    lienzo.height = Math.max(1,Math.round(imagen.height*escala));
    const contexto = lienzo.getContext("2d");
    if (!contexto) throw new Error("No se pudo preparar la foto.");
    contexto.drawImage(imagen,0,0,lienzo.width,lienzo.height);
    const blob = await new Promise<Blob|null>((resolve) => lienzo.toBlob(resolve,"image/jpeg",0.9));
    if (!blob) throw new Error("No se pudo preparar la foto.");
    return new File([blob],"fotografia.jpg",{type:"image/jpeg"});
  } finally { imagen.close(); }
}

export default function FotosProducto({ producto, ejecutar, refrescar, aviso }: {
  producto:Producto;ejecutar:Ejecutar;refrescar:()=>Promise<void>;aviso:(texto:string,error?:boolean)=>void;
}) {
  const [ocupado,setOcupado] = useState(false);
  const [revision,setRevision] = useState(0);
  async function subir(archivos:FileList|null, reemplazo?:string) {
    if (!archivos?.length) return;
    setOcupado(true);
    let cargadas=0;
    try {
      for (const archivo of Array.from(archivos)) {
        const datos = new FormData();
        datos.set("foto",await reducir(archivo));
        datos.set("producto",producto.id);
        if (reemplazo) datos.set("reemplazo",reemplazo);
        await respuesta(await fetch("/api/admin/fotos",{method:"POST",body:datos}));
        cargadas++;
      }
      aviso(reemplazo ? "Fotografía reemplazada." : "Fotografías guardadas.");
    } catch (e) {
      aviso(e instanceof Error ? e.message : "No se pudo subir la fotografía.",true);
    } finally {
      if (cargadas) {setRevision((i)=>i+1);await refrescar();}
      setOcupado(false);
    }
  }
  async function mover(indice:number,destino:number) {
    const orden=producto.fotos.map((foto)=>foto.id);
    const [id]=orden.splice(indice,1);
    orden.splice(destino,0,id);
    setOcupado(true);
    await ejecutar({accion:"orden_fotos",producto:producto.id,ids:orden},"Orden de fotografías guardado.");
    setOcupado(false);
  }
  const formatos="image/jpeg,image/png,image/webp,image/heic,image/heif";
  return (
    <section className={tarjeta+" grid gap-3"} aria-label="Fotografías">
      <h2 className="font-display text-xl font-semibold">Fotografías</h2>
      <label className="grid gap-1 text-sm font-semibold">
        Subir fotos desde el dispositivo
        <input type="file" accept={formatos} multiple disabled={ocupado || producto.fotos.length>=12}
          onChange={(e)=>{void subir(e.target.files);e.target.value="";}}
          className="min-h-11 w-full text-sm file:mr-2 file:rounded-xl file:border-0 file:bg-pink-light file:p-2"/>
      </label>
      {!producto.fotos.length && <p className="text-sm text-muted">Este producto aún no tiene fotografías.</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {producto.fotos.map((foto,i)=><li key={foto.id} className="min-w-0 rounded-xl border border-line p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={"/api/fotos/"+foto.id+"?v="+revision} alt={"Foto "+(i+1)+" de "+producto.nombre} loading="lazy"
            className="aspect-[4/3] w-full rounded-lg bg-background object-contain"/>
          <p className="mt-1 text-sm font-bold">{i===0 ? "Principal" : "Foto "+(i+1)}</p>
          <div className="flex flex-wrap gap-1">
            <button type="button" className={boton} disabled={ocupado || !i} onClick={()=>void mover(i,0)}>Hacer principal</button>
            <button type="button" className={boton} disabled={ocupado || !i} aria-label={"Adelantar foto "+(i+1)} onClick={()=>void mover(i,i-1)}>↑</button>
            <button type="button" className={boton} disabled={ocupado || i===producto.fotos.length-1} aria-label={"Atrasar foto "+(i+1)} onClick={()=>void mover(i,i+1)}>↓</button>
          </div>
          <label className="mt-1 grid gap-1 text-sm font-semibold">Reemplazar foto {i+1}
            <input type="file" accept={formatos} disabled={ocupado} className="min-h-11 w-full text-sm"
              onChange={(e)=>{void subir(e.target.files,foto.id);e.target.value="";}}/>
          </label>
        </li>)}
      </ul>
      {ocupado && <p role="status" className="text-sm">Guardando fotografías…</p>}
    </section>
  );
}
