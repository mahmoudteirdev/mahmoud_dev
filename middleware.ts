import { NextRequest, NextResponse } from "next/server"

const KNOWN_PUBLIC_ROUTES = new Set([
    "/",
    "/projects",
    "/admin/login",
    "/admin/recovery",
    "/admin/reset-password",
    "/llms.txt",
    "/sitemap.xml",
    "/robots.txt",
    "/opengraph-image",
])

function isMarkdownRequested(request: NextRequest): boolean {
    if (request.method !== "GET") return false
    if (request.headers.get("rsc") || request.nextUrl.searchParams.has("_rsc")) {
        return false
    }
    const accept = (request.headers.get("accept") || "").toLowerCase()
    return accept.includes("text/markdown")
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Protect /admin routes (except /admin/login, /admin/recovery, and /admin/reset-password)
    const isPublicAdminRoute = pathname.startsWith("/admin/login") ||
        pathname.startsWith("/admin/recovery") ||
        pathname.startsWith("/admin/reset-password")

    if (pathname.startsWith("/admin") && !isPublicAdminRoute) {
        const sessionCookie =
            request.cookies.get("better-auth.session_token") ||
            request.cookies.get("__Secure-better-auth.session_token")

        if (!sessionCookie?.value) {
            const loginUrl = new URL("/admin/login", request.url)
            loginUrl.searchParams.set("callbackUrl", pathname)
            return NextResponse.redirect(loginUrl)
        }
    }

    // Markdown content negotiation for AI agents
    if (isMarkdownRequested(request)) {
        if (pathname === "/" || pathname === "/projects") {
            return NextResponse.rewrite(new URL("/api/portfolio-markdown", request.url))
        }

        const isKnownRoute =
            KNOWN_PUBLIC_ROUTES.has(pathname) ||
            pathname.startsWith("/project/") ||
            pathname.startsWith("/admin")

        if (!isKnownRoute) {
            const notFoundUrl = new URL("/api/agent-not-found", request.url)
            notFoundUrl.searchParams.set("path", pathname)
            return NextResponse.rewrite(notFoundUrl)
        }
    }

    const response = NextResponse.next()
    if (pathname === "/" || pathname === "/projects") {
        response.headers.set("Vary", "Accept")
    }
    return response
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|api/|favicon\\.svg|icon\\.svg|robots\\.txt|sitemap\\.xml|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map|woff2?)$).*)',
    ]
}
