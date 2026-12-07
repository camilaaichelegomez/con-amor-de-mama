import { NextRequest, NextResponse } from "next/server";
import { respuestaAdmin } from "@/lib/admin-auth";

export function proxy(request: NextRequest) {
  const pruebas=process.env.PRUEBAS_PRIVADAS==="1";
  const admin=/^\/(?:api\/)?admin(?:\/|$)/.test(request.nextUrl.pathname);
  if (!pruebas && !admin) return NextResponse.next();

  const denegada=respuestaAdmin(request.headers);
  if (denegada) return denegada;
  const response=NextResponse.next();
  if (pruebas) {
    response.headers.set("X-Robots-Tag","noindex, nofollow");
    response.headers.set("Cache-Control","private, no-store");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static/).*)"],
};
