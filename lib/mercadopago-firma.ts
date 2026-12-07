import { createHmac, timingSafeEqual } from "node:crypto";

export function validarFirmaMercadoPago(url: URL, headers: Headers, secreto: string) {
  const id = url.searchParams.get("data.id")?.toLowerCase();
  const requestId = headers.get("x-request-id");
  const campos = new Map<string, string>();
  for (const campo of (headers.get("x-signature") ?? "").split(",")) {
    const [clave, valor, extra] = campo.trim().split("=");
    if (!clave || !valor || extra || campos.has(clave)) return null;
    campos.set(clave, valor);
  }
  const ts = campos.get("ts");
  const v1 = campos.get("v1");
  if (!id || !/^[a-z0-9]+$/.test(id) || !ts || !/^\d+$/.test(ts)
    || !v1 || !/^[a-f0-9]{64}$/i.test(v1)) return null;
  const manifest = "id:" + id + ";" + (requestId ? "request-id:" + requestId + ";" : "") + "ts:" + ts + ";";
  const esperado = createHmac("sha256", secreto).update(manifest).digest();
  return timingSafeEqual(esperado, Buffer.from(v1, "hex")) ? id : null;
}
