import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, LOGIN_PATH, REFRESH_COOKIE } from "@/lib/auth/constants";
import { isTokenExpired } from "@/lib/auth/jwt";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  if (token && !isTokenExpired(token)) return NextResponse.next();

  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  if (refresh && !isTokenExpired(refresh)) return NextResponse.next();

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = LOGIN_PATH;
  loginUrl.search = "";
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);

  const response = NextResponse.redirect(loginUrl);
  if (token) response.cookies.delete(AUTH_COOKIE);
  if (refresh) response.cookies.delete(REFRESH_COOKIE);
  return response;
}

export const config = {
  matcher: ["/publication/:path*"],
};