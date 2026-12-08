"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { formatoCLP } from "@/lib/producto";
import { API, campo, respuesta, tarjeta, type Ejecutar, type Panel } from "./datos";
import Productos from "./Productos";
import Inventario from "./Inventario";

type Tab = "resumen"|"productos"|"inventario"|"configuracion";
const titulos:Record<Tab,string>={resumen:"Resumen",productos:"Productos",inventario:"Inventario",configuracion:"Configuración comercial"};
const metricas = [
  ["activos","Productos activos"],["disponibles","Unidades disponibles"],["reservadas","Unidades reservadas"],
  ["vendidas","Unidades vendidas"],["pendientes","Pedidos pendientes"],["pagados","Pedidos pagados"],
  ["ventas","Ventas registradas"],["alertas","Variantes con stock bajo"],
] as const;

function Configuracion({ despacho, campania, promocionActiva, mensajePromocional, productosDestacados, productos, ejecutar }: {
  despacho:number; campania:string; promocionActiva:boolean; mensajePromocional:string;
  productosDestacados:string[]; productos:Panel["productos"]; ejecutar:Ejecutar;
}) {
  const [monto,setMonto]=useState(String(despacho));
  const [nombreCampania,setNombreCampania]=useState(campania);
  const [activa,setActiva]=useState(promocionActiva);
  const [mensaje,setMensaje]=useState(mensajePromocional);
  const [destacados,setDestacados]=useState(productosDestacados);
  const [ocupado,setOcupado]=useState(false);
  async function guardar(e:FormEvent) {
    e.preventDefault();
    setOcupado(true);
    await ejecutar({accion:"configuracion",despacho:Number(monto),campania:nombreCampania,
      promocionActiva:activa,mensajePromocional:mensaje,productosDestacados:destacados},"Campaña y tarifa actualizadas.");
    setOcupado(false);
  }
  return (
    <form className={tarjeta+" grid max-w-xl gap-3"} onSubmit={guardar}>
      <h2 className="font-display text-2xl font-semibold">Campaña y portada</h2>
      <label className="grid gap-1 font-semibold">Nombre de campaña
        <input className={campo} maxLength={80} required value={nombreCampania} onChange={(e)=>setNombreCampania(e.target.value)}/>
      </label>
      <label className="grid gap-1 font-semibold">Mensaje promocional
        <textarea className={campo} rows={3} maxLength={240} required value={mensaje} onChange={(e)=>setMensaje(e.target.value)}/>
      </label>
      <label className="inline-flex min-h-11 items-center gap-2 font-semibold">
        <input type="checkbox" checked={activa} onChange={(e)=>setActiva(e.target.checked)}/> Mostrar promoción en la portada
      </label>
      <fieldset className="grid gap-2">
        <legend className="font-semibold">Productos destacados</legend>
        {productos.length ? productos.map((producto)=><label key={producto.id} className="inline-flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={producto.variantes.some((v)=>destacados.includes(v.sku))}
            onChange={(e)=>setDestacados((actuales)=>e.target.checked
              ? Array.from(new Set([...actuales,...producto.variantes.map((v)=>v.sku)]))
              : actuales.filter((sku)=>!producto.variantes.some((v)=>v.sku===sku)))} />
          <span>{producto.nombre}</span>
        </label>) : <p className="text-sm text-muted">Crea productos para poder destacarlos.</p>}
      </fieldset>
      <hr className="border-line"/>
      <label className="grid gap-1 font-semibold">Despacho nacional de una unidad (CLP)
        <input className={campo} required type="number" inputMode="numeric" min={0} max={100000} value={monto} onChange={(e)=>setMonto(e.target.value)}/>
      </label>
      <p className="text-sm text-muted">Tarifa vigente {formatoCLP(despacho)}. La Unión tiene entrega gratuita. El despacho nacional de varias unidades sigue pendiente de confirmación.</p>
      <button type="submit" className="btn-primary min-h-11" disabled={ocupado}>Guardar configuración</button>
    </form>
  );
}

export default function PanelTienda({ tab }: {tab:Tab}) {
  const [datos,setDatos]=useState<Panel|null>(null);
  const [mensaje,setMensaje]=useState<{texto:string;error:boolean}|null>(null);
  const aviso=useCallback((texto:string,error=false)=>setMensaje({texto,error}),[]);
  const refrescar=useCallback(async (signal?:AbortSignal)=>{
    try { setDatos(await respuesta(await fetch(API,{cache:"no-store",signal}))); }
    catch(e) { if (!signal?.aborted) aviso(e instanceof Error ? e.message : "No pudimos abrir el panel.",true); }
  },[aviso]);
  useEffect(()=>{
    const controller=new AbortController();
    queueMicrotask(()=>{if (!controller.signal.aborted) void refrescar(controller.signal);});
    return ()=>controller.abort();
  },[refrescar]);

  useEffect(()=>{
    if (!mensaje || mensaje.error) return;
    const timer=window.setTimeout(()=>setMensaje(null),4500);
    return ()=>window.clearTimeout(timer);
  },[mensaje]);

  const ejecutar:Ejecutar=async (cuerpo,texto)=>{
    try {
      const data=await respuesta(await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(cuerpo)}));
      aviso(texto);
      await refrescar();
      return data;
    } catch(e) {
      aviso(e instanceof Error ? e.message : "No pudimos registrar el cambio.",true);
      return null;
    }
  };

  return (
    <main className="mx-auto grid max-w-6xl gap-4 px-4 py-7 sm:px-8">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">{titulos[tab]}</h1>
      {mensaje && <div role={mensaje.error ? "alert" : "status"}
        className={"fixed inset-x-4 bottom-4 z-[70] mx-auto flex max-w-lg items-center justify-between gap-2 rounded-xl border p-3 shadow-lg "+(mensaje.error ? "border-pink-dark bg-pink-light":"border-line bg-white")}>
        <p className="font-semibold">{mensaje.texto}</p>
        <button type="button" aria-label="Cerrar aviso" className="min-h-11 min-w-11 text-xl" onClick={()=>setMensaje(null)}>×</button>
      </div>}
      {!datos && <p className={tarjeta}>{mensaje?.error ? "El panel necesita una conexión con la base de datos." : "Cargando datos de la tienda…"}</p>}
      {datos && tab==="resumen" && <>
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {metricas.map(([id,nombre])=><div key={id} className={tarjeta}>
            <dt className="text-sm font-semibold text-muted">{nombre}</dt>
            <dd className="mt-2 font-display text-3xl font-semibold text-pink-dark">{datos.resumen[id]}</dd>
          </div>)}
        </dl>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin?tab=productos" className="btn-primary min-h-11">Administrar productos</Link>
          <Link href="/admin?tab=inventario" className="btn-secondary min-h-11">Revisar inventario</Link>
        </div>
      </>}
      {datos && tab==="productos" && <Productos productos={datos.productos} categorias={datos.categorias} ejecutar={ejecutar} refrescar={refrescar} aviso={aviso}/>}
      {datos && tab==="inventario" && <Inventario datos={datos} ejecutar={ejecutar} aviso={aviso}/>}
      {datos && tab==="configuracion" && <Configuracion key={datos.campania+datos.mensajePromocional} despacho={datos.despacho}
        campania={datos.campania} promocionActiva={datos.promocionActiva} mensajePromocional={datos.mensajePromocional}
        productosDestacados={datos.productosDestacados} productos={datos.productos} ejecutar={ejecutar}/>}
    </main>
  );
}
