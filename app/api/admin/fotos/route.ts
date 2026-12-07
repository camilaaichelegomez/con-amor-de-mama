import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { rechazarEscritura } from "@/lib/admin-escritura";
import { BUCKET_FOTOS } from "@/lib/fotos-storage";
import { UUID } from "@/lib/pagos-tienda";
import { supabaseAdmin } from "@/lib/supabase-admin";

const MAX_ARCHIVO = 4_000_000;
const fallo = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  const denegado = rechazarEscritura(request);
  if (denegado) return denegado;
  if (Number(request.headers.get("content-length")) > MAX_ARCHIVO + 10_000) return fallo("La fotografía supera el tamaño permitido.",413);
  const supabase = supabaseAdmin();
  if (!supabase) return fallo("Configura el almacenamiento del catálogo.",503);

  const datos = await request.formData().catch(() => null);
  const foto = datos?.get("foto");
  const producto = datos?.get("producto");
  const reemplazo = datos?.get("reemplazo");
  const idCliente = datos?.get("id");
  if (!(foto instanceof File) || !foto.size || foto.size > MAX_ARCHIVO
    || typeof producto !== "string" || !UUID.test(producto)
    || (idCliente != null && (typeof idCliente !== "string" || !UUID.test(idCliente)))
    || (reemplazo !== null && (typeof reemplazo !== "string" || !UUID.test(reemplazo)))) {
    return fallo("Elige una fotografía válida de hasta 4 MB.",400);
  }

  if (!reemplazo && typeof idCliente === "string") {
    const { data: anterior, error } = await supabase.from("fotos_tienda").select("producto_id").eq("id",idCliente).maybeSingle();
    if (error) return fallo("No pudimos comprobar el estado de la carga. Reintenta.",503);
    if (anterior) return anterior.producto_id===producto ? NextResponse.json({id:idCliente}) : fallo("La carga corresponde a otro producto.",409);
  }

  let optimizada: Buffer;
  try {
    const imagen = sharp(Buffer.from(await foto.arrayBuffer()), { limitInputPixels: 32_000_000 });
    const meta = await imagen.metadata();
    if (!meta.format || !["jpeg", "png", "webp", "heif"].includes(meta.format) || (meta.pages ?? 1)>1) {
      return fallo("Elige una foto JPEG, PNG, WebP o HEIF compatible.",415);
    }
    optimizada = await imagen.rotate().resize(1600,1600,{fit:"inside",withoutEnlargement:true})
      .toColourspace("srgb").jpeg({quality:86,mozjpeg:true}).toBuffer();
  } catch {
    return fallo("No pudimos leer esta fotografía. Prueba con una copia JPEG.",415);
  }
  const { data: existe, error: consulta } = await supabase.from("productos_tienda").select("id").eq("id",producto).maybeSingle();
  if (consulta || !existe) return fallo("Guarda el producto antes de subir fotos.",404);
  const id = typeof reemplazo === "string" ? reemplazo : typeof idCliente === "string" ? idCliente : randomUUID();
  const objeto = producto + "/" + id + "/" + randomUUID() + ".jpg";
  const bucket = supabase.storage.from(BUCKET_FOTOS);
  const { error: subida } = await bucket.upload(objeto,optimizada,{contentType:"image/jpeg",upsert:false});
  if (subida) return fallo("No pudimos subir la foto al almacenamiento.",503);
  const { data: anterior, error } = await supabase.rpc("foto_producto_v4", {
    p_producto: producto, p_foto: id, p_objeto: objeto, p_reemplazo: typeof reemplazo === "string",
  });
  if (error) {
    const comprobacion = await supabase.from("fotos_tienda").select("objeto,producto_id").eq("id",id).maybeSingle();
    if (!comprobacion.error && comprobacion.data?.objeto !== objeto) await bucket.remove([objeto]);
    if (!reemplazo && comprobacion.data?.producto_id===producto) return NextResponse.json({ id });
    return fallo("No pudimos guardar la foto en el producto. El producto admite hasta 12 fotografías.",409);
  }
  if (typeof anterior === "string") await bucket.remove([anterior]);
  return NextResponse.json({ id },{status:201});
}
