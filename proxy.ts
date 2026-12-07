import { NextRequest, NextResponse } from "next/server";
import { respuestaAdmin } from "@/lib/admin-auth";

export function proxy(request: NextRequest) {
  return respuestaAdmin(request.headers) ?? NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
