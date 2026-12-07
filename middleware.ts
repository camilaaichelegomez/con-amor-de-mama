import { NextRequest, NextResponse } from "next/server";

/**
 * Protege /admin con autenticación básica (usuario/contraseña del navegador).
 * Requiere ADMIN_PASSWORD en las variables de entorno; sin ella, /admin
 * queda bloqueado por completo (falla cerrado, no abierto).
 */
export function middleware(request: NextRequest) {
  const clave = process.env.ADMIN_PASSWORD;
  if (!clave) {
    return new NextResponse("Panel no configurado (falta ADMIN_PASSWORD)", { status: 503 });
  }

  const auth = request.headers.get("authorization");
  const esperado = "Basic " + Buffer.from(`camila:${clave}`).toString("base64");

  if (auth !== esperado) {
    return new NextResponse("Autenticación requerida", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Panel de pedidos"' },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/admin/:path*",
};
