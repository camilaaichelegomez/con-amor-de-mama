"use client";

import { useRef, useState, type FormEvent } from "react";
import { CANALES, TIPOS, boton, campo, fechaLocal, tarjeta, type Ejecutar, type Panel, type Variante } from "./datos";

const resultadoReserva: Record<string,string> = {
  liberado:"Reserva liberada y unidades devueltas.",retenida:"Reserva retenida. Revisa el detalle de la consulta.",
  requiere_segunda_verificacion:"Primera verificación registrada. Repite la consulta en al menos una hora.",
  aplicado:"Pago conciliado.",vendido:"La reserva ya está pagada.",ya_procesado:"El pago ya estaba conciliado.",
  revision:"Pago aprobado tardío. Revisa el stock para asignar estas unidades.",
  no_elegible:"La reserva todavía no cumple las condiciones de revisión.",sin_reserva:"La reserva no está disponible.",
};

function Formulario({ variante, ejecutar }: {variante?: Variante;ejecutar:Ejecutar}) {
  const [tipo,setTipo] = useState("ajuste");
  const [canal,setCanal] = useState("tienda");
  const [cantidad,setCantidad] = useState("");
  const [minimo,setMinimo] = useState(String(variante?.minimo ?? 0));
  const [motivo,setMotivo] = useState("");
  const [ocupado,setOcupado] = useState(false);
  const intento=useRef<{datos:string;id:string}|null>(null);
  async function guardar(e:FormEvent) {
    e.preventDefault();
    if (!variante) return;
    const datos={accion:"inventario",sku:variante.sku,tipo,canal,cantidad:tipo==="agotado" ? 0 : Number(cantidad),minimo:Number(minimo),motivo};
    const huella=JSON.stringify(datos);
    if (intento.current?.datos!==huella) intento.current={datos:huella,id:crypto.randomUUID()};
    setOcupado(true);
    const resultado=await ejecutar({...datos,referencia:intento.current.id},"Movimiento registrado.");
    setOcupado(false);
    if (resultado) {setCantidad("");setMotivo("");intento.current=null;}
  }
  return (
    <form onSubmit={guardar} className="grid min-w-0 gap-3">
      <fieldset disabled={ocupado || !variante} className="grid min-w-0 gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 font-semibold">Operación<select aria-label="Operación" value={tipo} className={campo} onChange={(e)=>{
            setTipo(e.target.value);setCantidad("");setCanal(e.target.value==="venta_externa" ? "instagram" : "tienda");
          }}><option value="ajuste">Ajuste manual</option><option value="venta_externa">Venta externa</option><option value="agotado">Marcar agotado</option></select></label>
          <label className="grid gap-1 font-semibold">Canal<select aria-label="Canal" className={campo} value={canal} onChange={(e)=>setCanal(e.target.value)}>
            {Object.entries(CANALES).filter(([id])=>tipo!=="venta_externa" || id!=="tienda")
              .map(([id,nombre])=><option key={id} value={id}>{nombre}</option>)}
          </select></label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {tipo!=="agotado" && <label className="grid gap-1 font-semibold">{tipo==="venta_externa" ? "Unidades vendidas" : "Ajuste de unidades (+ o −)"}
            <input required className={campo} type="number" inputMode={tipo==="venta_externa" ? "numeric" : "text"} min={tipo==="venta_externa" ? 1 : -100000} max={100000} value={cantidad} onChange={(e)=>setCantidad(e.target.value)}/>
          </label>}
          <label className="grid gap-1 font-semibold">Alerta cuando queden hasta
            <input required className={campo} type="number" inputMode="numeric" min={0} max={100000} value={minimo} onChange={(e)=>setMinimo(e.target.value)}/>
          </label>
        </div>
        <label className="grid gap-1 font-semibold">Motivo<textarea className={campo} required maxLength={250} rows={2} value={motivo} onChange={(e)=>setMotivo(e.target.value)}/></label>
        <button type="submit" className="btn-primary min-h-11">{ocupado ? "Guardando…" : "Registrar movimiento"}</button>
      </fieldset>
    </form>
  );
}

export default function Inventario({ datos, ejecutar, aviso }: {datos:Panel;ejecutar:Ejecutar;aviso:(texto:string,error?:boolean)=>void}) {
  const variantes=datos.productos.flatMap((p)=>p.variantes.map((v)=>({...v,producto:p.nombre,publicado:p.estado==="activo" && v.activa})));
  const [seleccion,setSeleccion]=useState("");
  const [soloBajo,setSoloBajo]=useState(false);
  const [ocupada,setOcupada]=useState("");
  const sku=seleccion || variantes.find((v)=>v.publicado)?.sku || variantes[0]?.sku;
  const variante=variantes.find((v)=>v.sku===sku);
  const vistos=variantes.filter((v)=>!soloBajo || (v.publicado && v.disponible<=v.minimo));
  async function conciliar(referencia:string) {
    setOcupada(referencia);
    const r=await ejecutar({accion:"conciliar",referencia},"Consulta realizada.");
    if (typeof r?.estado==="string") aviso(resultadoReserva[r.estado] ?? "Consulta registrada.");
    setOcupada("");
  }
  return (
    <div className="grid min-w-0 gap-4">
      <div className="grid min-w-0 gap-4 lg:grid-cols-2 lg:items-start">
        <section className={tarjeta+" grid gap-3"}>
          <h2 className="font-display text-xl font-semibold">Existencias por variante</h2>
          <label className="inline-flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" checked={soloBajo} onChange={(e)=>setSoloBajo(e.target.checked)}/> Solo alertas de stock bajo</label>
          <ul className="grid max-h-96 gap-2 overflow-y-auto">
            {vistos.map((v)=><li key={v.sku}>
              <button type="button" onClick={()=>setSeleccion(v.sku)} aria-pressed={v.sku===sku}
                className="grid min-h-12 w-full gap-1 rounded-xl border border-line p-3 text-left aria-pressed:border-pink-dark aria-pressed:bg-pink-light">
                <span className="font-semibold">{v.producto}{v.nombre==="Única" ? "" : " · "+v.nombre}</span>
                <span className="flex flex-wrap gap-x-2 text-sm text-muted">
                  <span>{v.disponible} disponibles</span><span>{v.reservado} reservadas</span><span>{v.vendido} vendidas</span>
                </span>
                {v.publicado && v.disponible<=v.minimo && <span className="text-sm font-bold text-pink-dark">{v.disponible===0 ? "Agotado" : "Stock bajo"}</span>}
              </button>
            </li>)}
          </ul>
          {!vistos.length && <p className="text-sm text-muted">No hay variantes para mostrar.</p>}
        </section>
        <section className={tarjeta+" grid gap-3"}>
          <h2 className="font-display text-xl font-semibold">Registrar ajuste o venta</h2>
          <label className="grid gap-1 font-semibold">Variante<select aria-label="Variante" className={campo} value={sku ?? ""} onChange={(e)=>setSeleccion(e.target.value)}>
            {!variantes.length && <option value="">Sin variantes</option>}
            {variantes.map((v)=><option key={v.sku} value={v.sku}>{v.producto} · {v.nombre}</option>)}
          </select></label>
          <Formulario key={sku} variante={variante} ejecutar={ejecutar}/>
        </section>
      </div>
      <section className={tarjeta+" grid gap-3"}>
        <h2 className="font-display text-xl font-semibold">Reservas para conciliar</h2>
        {!datos.reservas.length && <p className="text-muted">No hay reservas vencidas ni pagos tardíos pendientes de revisión.</p>}
        {datos.reservas.map((r)=><div key={r.referencia} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3">
          <div className="min-w-0">
            <p className="break-all text-sm font-bold">{r.referencia}</p>
            <p className="text-sm text-muted">{r.stock_estado==="revision" ? "Pago tardío" : "Vencida"} · {fechaLocal.format(new Date(r.vence))}</p>
            {r.nota_conciliacion && <p className="text-sm">{r.nota_conciliacion}</p>}
          </div>
          <button type="button" className={boton} disabled={!!ocupada} onClick={()=>void conciliar(r.referencia)}>
            {ocupada===r.referencia ? "Consultando…" : "Verificar en Mercado Pago"}
          </button>
        </div>)}
      </section>
      <section className={tarjeta+" grid gap-3"}>
        <h2 className="font-display text-xl font-semibold">Movimientos recientes</h2>
        {!datos.movimientos.length && <p className="text-muted">Aún no hay movimientos registrados.</p>}
        <ul className="grid max-h-[33rem] gap-2 overflow-y-auto">
          {datos.movimientos.map((m)=><li key={m.id} className="grid gap-1 rounded-xl border border-line p-3 text-sm">
            <p className="font-bold">{TIPOS[m.tipo as keyof typeof TIPOS]} · {CANAL_LABEL(m.canal)}</p>
            <p>{variantes.find((v)=>v.sku===m.sku)?.producto ?? m.sku} · {fechaLocal.format(new Date(m.creado))}</p>
            <p className="text-muted">{m.motivo}</p>
            <p className="font-semibold">Disponibles {m.disponible>0 ? "+" : ""}{m.disponible} · Reservadas {m.reservado>0 ? "+" : ""}{m.reservado} · Vendidas {m.vendido>0 ? "+" : ""}{m.vendido}</p>
          </li>)}
        </ul>
      </section>
    </div>
  );
}

function CANAL_LABEL(canal:string) { return CANALES[canal as keyof typeof CANALES] ?? canal; }
