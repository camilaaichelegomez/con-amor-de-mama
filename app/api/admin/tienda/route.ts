import { NextResponse } from "next/server";
import { respuestaAdmin } from "@/lib/admin-auth";
import { rechazarEscritura } from "@/lib/admin-escritura";
import { conciliarCompra, UUID } from "@/lib/pagos-tienda";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { PATRON_SKU } from "@/lib/compra";

const ESTADOS = ["borrador", "activo", "inactivo", "archivado"];
const CANALES = ["tienda", "instagram", "facebook", "mercado_libre", "otro"];
const fallo = (error: string, status = 400) => NextResponse.json({ error }, { status });
const texto = (dato: unknown, max: number) => typeof dato === "string" && dato.trim().length > 0 && dato.trim().length <= max;
const entero = (dato: unknown, min: number, max: number): dato is number =>
  typeof dato === "number" && Number.isInteger(dato) && dato >= min && dato <= max;
const uuid = (dato: unknown): dato is string => typeof dato === "string" && UUID.test(dato);
const urlExterna = (dato: unknown) => typeof dato === "string" && (dato === "" || /^https:\/\/(www\.)?amazon\./i.test(dato)) && dato.length <= 1000;
const paginasMuestra = (dato: unknown) => Array.isArray(dato) && dato.length <= 12 && dato.every((pagina) => typeof pagina === "string" && pagina.length <= 1000);

export async function GET(request: Request) {
  const denegado = respuestaAdmin(request.headers);
  if (denegado) return denegado;
  const supabase = supabaseAdmin();
  if (!supabase) return fallo("Configura la base de datos del panel.", 503);
  const { data, error } = await supabase.rpc("panel_tienda_v4");
  if (error || !data) return fallo("No pudimos cargar el panel. Comprueba que las migraciones estén aplicadas.", 503);
  const { data: metadatos, error: errorMetadatos } = await supabase.from("productos_tienda")
    .select("id,tipo,autor,publico_recomendado,paginas_muestra,formato,amazon_url,venta_directa");
  if (errorMetadatos) return fallo("No pudimos cargar los metadatos editoriales.", 503);
  const porId = new Map((metadatos ?? []).map((producto) => [producto.id, producto]));
  data.productos = data.productos.map((producto: { id: string }) => ({ ...producto, ...(porId.get(producto.id) ?? {
    tipo: "producto", autor: "", publico_recomendado: "", paginas_muestra: [], formato: "", amazon_url: "", venta_directa: false,
  }) }));
  return NextResponse.json(data, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const denegado = rechazarEscritura(request);
  if (denegado) return denegado;
  const supabase = supabaseAdmin();
  if (!supabase) return fallo("Configura la base de datos del panel.", 503);
  const body = await request.json().catch(() => null);
  try {
    switch (body?.accion) {
      case "producto": {
        const p = body.producto;
        if (!p || (p.id !== null && !uuid(p.id)) || !texto(p.nombre,120) || !texto(p.categoriaNombre,80)
          || typeof p.categoria !== "string" || !/^[a-z0-9][a-z0-9-]{0,59}$/.test(p.categoria)
          || typeof p.descripcion !== "string" || p.descripcion.length > 3000 || !ESTADOS.includes(p.estado)
          || !["producto","libro"].includes(p.tipo) || typeof p.autor !== "string" || p.autor.length > 240
          || typeof p.publico_recomendado !== "string" || p.publico_recomendado.length > 240
          || !paginasMuestra(p.paginas_muestra) || typeof p.formato !== "string" || p.formato.length > 80
          || !urlExterna(p.amazon_url) || typeof p.venta_directa !== "boolean"
          || !Array.isArray(p.variantes) || p.variantes.length < 1 || p.variantes.length > 30) return fallo("Revisa los datos del producto.");
        for (const v of p.variantes) {
          if (!v || (v.sku !== null && (typeof v.sku !== "string" || !PATRON_SKU.test(v.sku)))
            || !texto(v.nombre,100) || !entero(v.precio,1,10_000_000)
            || (v.promocion !== null && !entero(v.promocion,1,v.precio-1))
            || typeof v.activa !== "boolean") return fallo("Cada variante necesita un nombre, un precio y una promoción inferior al precio regular.");
        }
        const { data, error } = await supabase.rpc("guardar_producto_v4", { p_id: p.id, p_datos: p });
        if (error) return fallo("No pudimos guardar el producto.", 409);
        const { error: errorEditorial } = await supabase.from("productos_tienda").update({
          tipo:p.tipo, autor:p.autor.trim(), publico_recomendado:p.publico_recomendado.trim(), paginas_muestra:p.paginas_muestra,
          formato:p.formato.trim(), amazon_url:p.amazon_url.trim(), venta_directa:p.venta_directa,
        }).eq("id",data);
        if (errorEditorial) return fallo("El producto se guardó, pero no pudimos guardar sus datos editoriales.", 409);
        return NextResponse.json({ id: data });
      }
      case "inventario": {
        if (typeof body.sku !== "string" || !PATRON_SKU.test(body.sku) || !uuid(body.referencia)
          || !["ajuste","agotado","venta_externa"].includes(body.tipo) || !CANALES.includes(body.canal)
          || !entero(body.cantidad,-100000,100000) || !entero(body.minimo,0,100000) || !texto(body.motivo,250)
          || (body.tipo === "venta_externa" && (body.cantidad < 1 || body.canal === "tienda"))) return fallo("Revisa las unidades, el canal y el motivo.");
        const { data, error } = await supabase.rpc("movimiento_manual_v4", {
          p_sku: body.sku, p_ref: body.referencia, p_tipo: body.tipo, p_cantidad: body.cantidad,
          p_minimo: body.minimo, p_canal: body.canal, p_motivo: body.motivo.trim(),
        });
        if (error) return fallo(error.message === "INVENTARIO_NO_DISPONIBLE"
          ? "Las unidades disponibles no alcanzan. El inventario sigue igual." : "No pudimos registrar el movimiento.", 409);
        return NextResponse.json({ aplicado: data });
      }
      case "orden_fotos": {
        if (!uuid(body.producto) || !Array.isArray(body.ids) || body.ids.length > 12 || !body.ids.every(uuid)) return fallo("Revisa el orden de las fotos.");
        const { data, error } = await supabase.rpc("ordenar_fotos_v4", { p_producto: body.producto, p_fotos: body.ids });
        if (error || !data) return fallo("Las fotos cambiaron. Recarga el producto y vuelve a ordenarlas.", 409);
        return NextResponse.json({ ok: true });
      }
      case "configuracion": {
        if (!entero(body.despacho,0,100000)) return fallo("Escribe un importe de despacho válido en pesos.");
        if (!texto(body.campania,80) || !texto(body.mensajePromocional,240)
          || typeof body.promocionActiva !== "boolean"
          || !Array.isArray(body.productosDestacados)
          || !body.productosDestacados.every((sku: unknown) => typeof sku === "string" && /^[a-z0-9][a-z0-9-]{0,79}$/.test(sku))) {
          return fallo("Revisa la campaña y los productos destacados.");
        }
        const { error } = await supabase.from("config_tienda").update({
          despacho_nacional: body.despacho,
          campania: body.campania.trim(),
          promocion_activa: body.promocionActiva,
          mensaje_promocional: body.mensajePromocional.trim(),
          productos_destacados: body.productosDestacados,
        }).eq("singleton",true);
        if (error) return fallo("No pudimos guardar la configuración.", 503);
        return NextResponse.json({ ok: true });
      }
      case "conciliar": {
        if (process.env.PRUEBAS_PRIVADAS==="1") return fallo("Las operaciones con Mercado Pago están desactivadas en pruebas.",403);
        if (!uuid(body.referencia)) return fallo("Escribe una referencia válida.");
        const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
        if (!token) return fallo("Configura Mercado Pago para verificar esta reserva.", 503);
        return NextResponse.json({ estado: await conciliarCompra(supabase, body.referencia, token) });
      }
      default:
        return fallo("Esta operación no está disponible.");
    }
  } catch {
    return fallo("No pudimos completar la operación. Vuelve a intentarlo.", 503);
  }
}
