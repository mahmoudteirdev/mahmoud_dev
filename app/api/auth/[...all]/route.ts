import { auth } from "@/lib/auth";
import { authRateLimit, isRateLimitingConfigured } from "@/lib/ratelimit";
import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";

const handler = toNextJsHandler(auth);

const RATE_LIMITED_PATHS = [
    "/sign-in",
    "/request-password-reset",
    "/forget-password",
    "/magic-link",
];

export const GET = async (req: Request) => {
    try {
        return await handler.GET(req);
    } catch (error) {
        console.error("[AUTH API] GET Error:", error);
        throw error;
    }
};

export const POST = async (req: Request) => {
    try {
        const url = new URL(req.url);

        if (
            isRateLimitingConfigured &&
            RATE_LIMITED_PATHS.some((path) => url.pathname.includes(path))
        ) {
            const ip =
                req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
                req.headers.get("x-real-ip") ||
                "127.0.0.1";
            const { success } = await authRateLimit.limit(ip);
            if (!success) {
                return NextResponse.json(
                    { error: "Too many authentication attempts. Please try again later." },
                    { status: 429 }
                );
            }
        }

        return await handler.POST(req);
    } catch (error) {
        console.error("[AUTH API] POST Error:", error);
        throw error;
    }
};
