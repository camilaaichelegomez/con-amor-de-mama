import { createHash, timingSafeEqual } from "node:crypto";

function huella(valor: string) {
  return createHash("sha256").update(valor).digest();
}

export function respuestaAdmin(headers: Headers) {
  const clave = process.env.ADMIN_PASSWORD;
  const cache = { "Cache-Control": "private, no-store" };
  if (!clave) return new Response("Panel no configurado", { status: 503, headers: cache });

  const auth = headers.get("authorization")?.match(/^Basic\s+([A-Za-z0-9+/=]+)$/i);
  const esperado = Buffer.from("camila:" + clave).toString("base64");
  if (!auth || !timingSafeEqual(huella(esperado), huella(auth[1]))) {
    return new Response("Autenticación requerida", {
      status: 401, headers: { ...cache, "WWW-Authenticate": 'Basic realm="Panel de pedidos"' },
    });
  }
  return null;
}
