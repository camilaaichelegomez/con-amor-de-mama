import { respuestaAdmin } from "@/lib/admin-auth";
import { BUCKET_FOTOS } from "@/lib/fotos-storage";
import { UUID } from "@/lib/pagos-tienda";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(request: Request, context: { params: Promise<{id:string}> }) {
  const { id } = await context.params;
  const no = () => new Response(null,{status:404});
  if (!UUID.test(id)) return no();
  const supabase = supabaseAdmin();
  if (!supabase) return no();
  const { data: foto, error } = await supabase.from("fotos_tienda").select("objeto,producto_id").eq("id",id).maybeSingle();
  if (error || !foto) return no();
  if (respuestaAdmin(request.headers)) {
    const { data: producto } = await supabase.from("productos_tienda").select("estado").eq("id",foto.producto_id).maybeSingle();
    if (producto?.estado !== "activo") return no();
  }
  const { data, error: fallo } = await supabase.storage.from(BUCKET_FOTOS).download(foto.objeto);
  if (fallo || !data) return no();
  return new Response(data,{headers:{
    "Content-Type":"image/jpeg","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff",
  }});
}
