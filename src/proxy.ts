import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Proxy (antes "middleware") para /admin:
 *  - refresca la sesión de Supabase (cookies) en cada visita,
 *  - manda a /admin/login si no hay sesión, y a /admin si ya la hay.
 *
 * Es solo un primer filtro: cada página y acción del panel vuelve a
 * verificar que el usuario sea administrador (ver src/lib/auth.ts), y las
 * políticas RLS de la base de datos son la última barrera.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([clave, valor]) => response.headers.set(clave, valor));
      },
    },
  });

  // getClaims valida el token y lo refresca si hace falta.
  const { data } = await supabase.auth.getClaims();
  const conSesion = Boolean(data?.claims);
  const enLogin = request.nextUrl.pathname.startsWith("/admin/login");

  if (!conSesion && !enLogin) return redirigir(request, response, "/admin/login");
  if (conSesion && enLogin) return redirigir(request, response, "/admin");
  return response;
}

/** Redirige conservando las cookies de sesión que se hayan actualizado. */
function redirigir(request: NextRequest, response: NextResponse, ruta: string) {
  const redireccion = NextResponse.redirect(new URL(ruta, request.url));
  response.cookies.getAll().forEach((c) => redireccion.cookies.set(c));
  return redireccion;
}

export const config = {
  matcher: ["/admin/:path*"],
};
