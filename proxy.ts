import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "./lib/supabase/proxy";

export async function proxy(request: NextRequest) {
    if (request.nextUrl.pathname === "/" || request.nextUrl.pathname === "/demo") {
        return NextResponse.next();
    }
    return updateSession(request);
}

export const config = {
    // Skip Next.js internals and static assets.
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
    ],
};
