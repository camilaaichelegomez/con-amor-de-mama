"use client";

import { useRef, useState, type FormEvent } from "react";
import { boton, campo, tarjeta, type Ejecutar, type Producto, type Variante } from "./datos";

function Ajuste({ variante, ejecutar }:{variante:Variante;ejecutar:Ejecutar}) {
  const [cantidad,setCantidad]=useState("");
  const [ocupado,setOcupado]=useState(false);
  const intento=useRef<{cantidad:number;id:string}|null>(null);

  async function guardar(e:FormEvent) {
    e.preventDefault();
    const delta=Number(cantidad);
    if (!Number.isInteger(delta) || !delta) return;
    if (intento.current?.cantidad!==delta) intento.current={cantidad:delta,id:crypto.randomUUID()};
    setOcupado(true);
    try {
      const resultado=await ejecutar({accion:"inventario",sku:variante.sku,referencia:intento.current.id,
        tipo:"ajuste",cantidad:delta,minimo:variante.minimo,canal:"tienda",motivo:"Ajuste desde ficha del producto"},"Stock actualizado.");
      if (resultado) {setCantidad("");intento.current=null;}
    } finally {setOcupado(false);}
  }

  return (
    <form onSubmit={guardar} className="grid gap-2 rounded-xl border border-line p-3">
      <p className="font-semibold">{variante.nombre} · {variante.disponible} disponibles</p>
      <div className="grid gap-2 min-[400px]:grid-cols-[1fr_auto] min-[400px]:items-end">
        <label className="grid gap-1 text-sm font-semibold">Unidades para sumar o restar
          <input type="number" min={-variante.disponible} max={100000} required disabled={ocupado}
            className={campo} value={cantidad} onChange={(e)=>setCantidad(e.target.value)}/>
        </label>
        <button type="submit" className={boton} disabled={ocupado || !Number(cantidad)}>{ocupado ? "Guardando…" : "Actualizar stock"}</button>
      </div>
    </form>
  );
}

export default function StockProducto({producto,ejecutar}:{producto:Producto;ejecutar:Ejecutar}) {
  return <section id="stock-producto" className={tarjeta+" grid scroll-mt-6 gap-3"}>
    <h2 className="font-display text-xl font-semibold">Stock del producto</h2>
    {producto.variantes.map((variante)=><Ajuste key={variante.sku} variante={variante} ejecutar={ejecutar}/>)}
  </section>;
}
