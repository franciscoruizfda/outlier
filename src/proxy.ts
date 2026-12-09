import { NextResponse, type NextRequest } from "next/server";
import { claveEquipo, COOKIE_SESION, leerSesion } from "@/core/sesion";

/**
 * La app interna (todo el proceso) es solo para Ger y Fran.
 * Quedan afuera: /portal (vista del cliente, entra con su link), /ingresar y /api
 * (la cola usa sus propios tokens).
 */
export async function proxy(req: NextRequest) {
  const clave = claveEquipo();
  if (!clave) return NextResponse.next();
  const miembro = await leerSesion(req.cookies.get(COOKIE_SESION)?.value, clave);
  if (miembro) return NextResponse.next();
  const url = new URL("/ingresar", req.url);
  if (req.nextUrl.pathname !== "/") url.searchParams.set("volver", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!api|portal|ingresar|_next/static|_next/image|favicon\\.ico).*)"],
};
