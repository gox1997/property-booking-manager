import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "../../types/database.types";
import { getSupabaseEnv } from "./env";

const LOGIN_PATH = "/login";
const HOME_PATH = "/dashboard";

/** Pages only for signed-out users; signed-in users are sent to the dashboard. */
const AUTH_PATHS: readonly string[] = [LOGIN_PATH, "/register"];

/** Routes reachable without a session. Everything else requires login. */
const PUBLIC_PATHS: readonly string[] = [...AUTH_PATHS, "/auth"];

function isPublicPath(pathname: string): boolean {
    return PUBLIC_PATHS.some(
        (path) => pathname === path || pathname.startsWith(`${path}/`),
    );
}

/** Redirects while carrying over any refreshed session cookies. */
function redirectTo(
    request: NextRequest,
    pathname: string,
    source: NextResponse,
    next?: string,
) {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = "";
    if (next) url.searchParams.set("next", next);

    const response = NextResponse.redirect(url);
    // Carry every refreshed Supabase cookie onto the redirect response so
    // the browser does not lose session updates when navigation occurs.
    for (const cookie of source.cookies.getAll()) {
        response.cookies.set(cookie);
    }
    return response;
}

/**
 * Refreshes the Supabase auth session on every matched request and
 * redirects unauthenticated users to /login.
 */
export async function updateSession(
    request: NextRequest,
): Promise<NextResponse> {
    // The OAuth callback exchanges the one-time PKCE code and writes the new
    // session cookies itself. Do not refresh/redirect that request in proxy.
    if (request.nextUrl.pathname === "/auth/callback") {
        return NextResponse.next({ request });
    }

    let response = NextResponse.next({ request });
    const { url, anonKey } = getSupabaseEnv();

    const supabase = createServerClient<Database>(url, anonKey, {
        cookies: {
            getAll() {
                return request.cookies.getAll();
            },
            setAll(cookiesToSet) {
                // Update the incoming request so Server Components see fresh cookies...
                for (const { name, value } of cookiesToSet) {
                    request.cookies.set(name, value);
                }
                // ...and the outgoing response so the browser stores them.
                response = NextResponse.next({ request });
                for (const { name, value, options } of cookiesToSet) {
                    response.cookies.set(name, value, options);
                }
            },
        },
    });

    // Do not put any logic between createServerClient and getUser():
    // getUser() validates the token with Supabase Auth and triggers the refresh.
    const {
        data: { user },
    } = await supabase.auth.getUser();

    const { pathname } = request.nextUrl;

    if (!user && !isPublicPath(pathname)) {
        return redirectTo(request, LOGIN_PATH, response, pathname);
    }

    if (user && AUTH_PATHS.includes(pathname)) {
        return redirectTo(request, HOME_PATH, response);
    }

    return response;
}
