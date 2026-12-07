"use client";

import { useState } from "react";
import { Camera, Images } from "lucide-react";
import { boton, tarjeta, type Ejecutar, type Producto } from "./datos";

interface Pendiente { id:string; archivo:File; reemplazo?:string; error?:string }

async function reducir(archivo:File):Promise<File> {
  if (archivo.size<=260_000) return archivo;
  let imagen:ImageBitmap;
  try { imagen=await createImageBitmap(archivo); }
  catch {
    if (archivo.size<=3_800_000) return archivo;
    throw new Error("No podemos comprimir este formato en el teléfono. Elige una copia JPEG de hasta 4 MB.");
  }
  try {
    const escala=Math.min(1,1600/Math.max(imagen.width,imagen.height));
    const lienzo=document.createElement("canvas");
    lienzo.width=Math.max(1,Math.round(imagen.width*escala));
    lienzo.height=Math.max(1,Math.round(imagen.height*escala));
    const contexto=lienzo.getContext("2d");
    if (!contexto) return archivo;
    contexto.drawImage(imagen,0,0,lienzo.width,lienzo.height);
    const blob=await new Promise<Blob|null>((resolve)=>lienzo.toBlob(resolve,"image/jpeg",0.84));
    return blob && blob.size<archivo.size ? new File([blob],"fotografia.jpg",{type:"image/jpeg"}) : archivo;
  } finally { imagen.close(); }
}

function transferir(datos:FormData, progreso:(valor:number|null)=>void) {
  return new Promise<void>((resolve,reject)=>{
    const xhr=new XMLHttpRequest();
    xhr.open("POST","/api/admin/fotos");
    xhr.timeout=120_000;
    xhr.upload.onprogress=(evento)=>{if(evento.lengthComputable) progreso(Math.round(evento.loaded/evento.total*100));};
    xhr.upload.onload=()=>progreso(null);
    xhr.onload=()=>{
      if (xhr.status>=200 && xhr.status<300) {resolve();return;}
      let mensaje="No se guardó la fotografía.";
      try {mensaje=JSON.parse(xhr.responseText)?.error ?? mensaje;} catch {}
      reject(new Error(mensaje));
    };
    xhr.onerror=xhr.ontimeout=()=>reject(new Error("Se interrumpió la conexión. Puedes reintentar esta foto."));
    xhr.send(datos);
  });
}

export default function FotosProducto({ producto, ejecutar, refrescar, aviso }: {
  producto:Producto;ejecutar:Ejecutar;refrescar:()=>Promise<void>;aviso:(texto:string,error?:boolean)=>void;
}) {
  const [ocupado,setOcupado]=useState(false);
  const [revision,setRevision]=useState(0);
  const [pendientes,setPendientes]=useState<Pendiente[]>([]);
  const [avance,setAvance]=useState("");
  const cupos=Math.max(0,12-producto.fotos.length-pendientes.filter((foto)=>!foto.reemplazo).length);

  function elegir(archivos:FileList|null,reemplazo?:string) {
    if (!archivos?.length) return;
    const elegidas=Array.from(archivos).slice(0,reemplazo ? 1 : cupos)
      .map((archivo)=>({id:crypto.randomUUID(),archivo,reemplazo}));
    if (elegidas.length<archivos.length) aviso("Se agregaron las fotos que caben. El límite es de 12 por producto.");
    setPendientes((prev)=>[...(reemplazo ? prev.filter((foto)=>foto.reemplazo!==reemplazo) : prev),...elegidas]);
  }

  async function subir() {
    if (!pendientes.length || ocupado) return;
    setOcupado(true);
    let cargadas=0;
    let fallos=0;
    try {
      for (const [indice,foto] of pendientes.entries()) {
        const prefijo="Foto "+(indice+1)+" de "+pendientes.length;
        setAvance(prefijo+" · Preparando");
        try {
          const datos=new FormData();
          datos.set("foto",await reducir(foto.archivo));
          datos.set("producto",producto.id);
          if (foto.reemplazo) datos.set("reemplazo",foto.reemplazo);
          else datos.set("id",foto.id);
          await transferir(datos,(valor)=>setAvance(prefijo+(valor===null ? " · Guardando" : " · "+valor+" %")));
          setPendientes((prev)=>prev.filter((item)=>item.id!==foto.id));
          cargadas++;
        } catch(e) {
          const error=e instanceof Error ? e.message : "No se guardó la fotografía.";
          setPendientes((prev)=>prev.map((item)=>item.id===foto.id ? {...item,error} : item));
          fallos++;
        }
      }
      if (fallos) aviso("Revisa las fotos pendientes. Las que se guardaron ya están en el producto.",true);
      else if (cargadas) aviso("Fotografías guardadas.");
    } finally {
      if (cargadas) {setRevision((i)=>i+1);await refrescar();}
      setAvance("");
      setOcupado(false);
    }
  }

  async function mover(indice:number,destino:number) {
    const orden=producto.fotos.map((foto)=>foto.id);
    const [id]=orden.splice(indice,1);
    orden.splice(destino,0,id);
    setOcupado(true);
    try {await ejecutar({accion:"orden_fotos",producto:producto.id,ids:orden},"Orden de fotografías guardado.");}
    finally {setOcupado(false);}
  }

  return (
    <section id="fotos-producto" className={tarjeta+" grid scroll-mt-6 gap-3"} aria-label="Fotografías">
      <h2 className="font-display text-xl font-semibold">Fotografías</h2>
      <div className="grid grid-cols-2 gap-2">
        <label className={boton+" relative cursor-pointer justify-center text-center focus-within:ring-2 focus-within:ring-pink-dark"}>
          <Images size={18} aria-hidden="true"/> Galería
          <input aria-label="Elegir fotos de la galería" type="file" accept="image/*" multiple disabled={ocupado || !cupos}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={(e)=>{elegir(e.target.files);e.target.value="";}}/>
        </label>
        <label className={boton+" relative cursor-pointer justify-center text-center focus-within:ring-2 focus-within:ring-pink-dark"}>
          <Camera size={18} aria-hidden="true"/> Cámara
          <input aria-label="Tomar una foto" type="file" accept="image/*" capture="environment" disabled={ocupado || !cupos}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={(e)=>{elegir(e.target.files);e.target.value="";}}/>
        </label>
      </div>
      {pendientes.length>0 && (
        <div className="grid gap-2 rounded-xl bg-background p-3">
          <ul className="grid gap-2">
            {pendientes.map((foto)=>(
              <li key={foto.id} className="flex min-w-0 items-center gap-2 text-sm">
                <div className="min-w-0 flex-1 break-words">
                  <p className="font-semibold">{foto.archivo.name}</p>
                  {foto.error && <p className="text-pink-dark">{foto.error}</p>}
                </div>
                <button type="button" className="min-h-11 min-w-11 text-lg" aria-label={"Quitar "+foto.archivo.name}
                  disabled={ocupado} onClick={()=>setPendientes((prev)=>prev.filter((item)=>item.id!==foto.id))}>×</button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-primary min-h-11 w-full" disabled={ocupado} onClick={()=>void subir()}>
            {ocupado ? "Subiendo…" : pendientes.some((foto)=>foto.error) ? "Reintentar fotos pendientes" : pendientes.length===1 ? "Subir foto" : "Subir "+pendientes.length+" fotos"}
          </button>
        </div>
      )}
      {avance && <p role="status" className="text-sm font-semibold">{avance}</p>}
      {!producto.fotos.length && !pendientes.length && <p className="text-sm text-muted">Puedes agregar fotos más tarde.</p>}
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
            <input type="file" accept="image/*" disabled={ocupado} className="min-h-11 w-full text-sm"
              onChange={(e)=>{elegir(e.target.files,foto.id);e.target.value="";}}/>
          </label>
        </li>)}
      </ul>
    </section>
  );
}
