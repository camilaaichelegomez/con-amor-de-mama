import { MercadoPagoConfig, Payment, Preference } from "mercadopago";
import { MONEDA } from "./producto";
import { supabaseAdmin } from "./supabase-admin";

type BD = NonNullable<ReturnType<typeof supabaseAdmin>>;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ESTADOS = new Set(["pending", "approved", "authorized", "in_process", "in_mediation", "rejected", "cancelled", "refunded", "charged_back"]);
const TERMINALES = new Set(["rejected", "cancelled"]);

export function clienteMercadoPago(accessToken: string) {
  return new MercadoPagoConfig({ accessToken, options: { timeout: 6500 } });
}

export async function aplicarPago(supabase: BD, pago: Awaited<ReturnType<Payment["get"]>>) {
  const referencia = pago.external_reference;
  const fecha = pago.date_last_updated ?? pago.date_approved ?? pago.date_created;
  if (!pago.id || !referencia || !UUID.test(referencia) || pago.currency_id !== MONEDA
    || !Number.isSafeInteger(pago.transaction_amount) || !pago.status || !ESTADOS.has(pago.status)
    || !fecha || !Number.isFinite(Date.parse(fecha))) return "inconsistente";
  const { data, error } = await supabase.rpc("aplicar_pago_tienda", {
    p_referencia: referencia, p_pago: String(pago.id), p_importe: pago.transaction_amount,
    p_moneda: pago.currency_id, p_estado: pago.status, p_actualizado: fecha,
  });
  if (error) throw new Error("No se pudo aplicar el pago");
  return data as string;
}

export async function conciliarCompra(supabase: BD, referencia: string, accessToken: string) {
  const inicio = new Date().toISOString();
  const { data: compra, error } = await supabase.from("compras_tienda")
    .select("preferencia,vence,stock_estado").eq("referencia", referencia).maybeSingle();
  if (error) throw new Error("No se pudo leer la reserva");
  if (!compra) return "sin_reserva";
  if (compra.stock_estado !== "revision"
    && (compra.stock_estado !== "reservado" || Date.parse(compra.vence)>Date.now())) return "no_elegible";

  const cliente = clienteMercadoPago(accessToken);
  const payment = new Payment(cliente);
  const registrar = async (terminal: boolean, nota: string) => {
    const { data, error } = await supabase.rpc("conciliar_reserva_v4", {
      p_referencia: referencia, p_inicio: inicio, p_terminal: terminal, p_nota: nota,
    });
    if (error) throw new Error("No se pudo conciliar la reserva");
    return data as string;
  };
  try {
    const listado = await payment.search({ options: { external_reference: referencia, limit: 50 } });
    const pagos = listado.results;
    if (!Array.isArray(pagos) || listado.paging?.total !== pagos.length
      || pagos.some((pago) => pago.external_reference !== referencia || !pago.status || !ESTADOS.has(pago.status))) {
      return registrar(false, "Mercado Pago devolvió resultados incompletos o ambiguos");
    }
    const aprobados = pagos.filter((pago) => pago.status === "approved");
    if (aprobados.length > 1) return registrar(false, "Más de un pago aprobado para la misma referencia");
    if (aprobados.length === 1) {
      const pago = await payment.get({ id: String(aprobados[0].id) });
      if (pago.external_reference !== referencia || pago.status !== "approved") {
        return registrar(false, "El pago cambió durante la consulta");
      }
      const resultado = await aplicarPago(supabase, pago);
      if (resultado === "inconsistente") return registrar(false, "Pago aprobado con importe, moneda o referencia incompatibles");
      return resultado;
    }
    if (pagos.some((pago) => !TERMINALES.has(pago.status!))) {
      return registrar(false, "Existe un pago pendiente, en revisión o con devolución");
    }
    if (pagos.length) {
      const ultimo = [...pagos].sort((a,b) => Date.parse(b.date_last_updated ?? b.date_created ?? "")
        - Date.parse(a.date_last_updated ?? a.date_created ?? ""))[0];
      const pago = await payment.get({ id: String(ultimo.id) });
      if (pago.external_reference !== referencia || !pago.status || !TERMINALES.has(pago.status)
        || await aplicarPago(supabase, pago) === "inconsistente") {
        return registrar(false, "El intento fallido todavía no se puede conciliar");
      }
    }
    if (compra.preferencia) {
      const preferencia = await new Preference(cliente).get({ preferenceId: compra.preferencia });
      const fin = Date.parse(preferencia.expiration_date_to ?? "");
      if (preferencia.external_reference !== referencia || !preferencia.expires
        || !Number.isFinite(fin) || fin > Date.now()-24*60*60*1000) {
        return registrar(false, "Todavía no se confirma el vencimiento de la preferencia");
      }
    }
    return registrar(true, "Consulta completa, sin pagos aprobados o pendientes");
  } catch {
    return registrar(false, "Mercado Pago o el registro de la conciliación no respondió correctamente");
  }
}
