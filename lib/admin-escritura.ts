import { respuestaAdmin } from "./admin-auth";

export function rechazarEscritura(request: Request) {
  const denegada = respuestaAdmin(request.headers);
  if (denegada) return denegada;

  const origin = request.headers.get("origin");
  const sitio = request.headers.get("sec-fetch-site");
  const esperado = process.env.TIENDA_ORIGEN ?? new URL(request.url).origin;
  if (!origin || !esMismoOrigen(origin, esperado) || sitio === "cross-site") {
    return new Response("Origen no autorizado", { status: 403 });
  }
  return null;
}

function esMismoOrigen(origin: string, esperado: string) {
  if (origin === esperado) return true;
  if (process.env.TIENDA_ORIGEN) return false;
  try {
    const a = new URL(origin);
    const b = new URL(esperado);
    const loopback = new Set(["localhost","127.0.0.1","[::1]"]);
    return loopback.has(a.hostname) && loopback.has(b.hostname) && a.port === b.port && a.protocol === b.protocol;
  } catch {
    return false;
  }
}