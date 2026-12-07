import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { magicLink } from "better-auth/plugins";
import prisma from "./db";
import { Resend } from "resend";
import { recoveryEmailTemplate, magicLinkEmailTemplate } from "./email-templates";

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

function getTrustedOrigins(): string[] {
    const candidates = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        process.env.BETTER_AUTH_URL,
        process.env.NEXT_PUBLIC_APP_URL,
        process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
        process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
            : undefined,
    ];

    const origins = new Set<string>();
    for (const raw of candidates) {
        if (!raw) continue;
        try {
            origins.add(new URL(raw).origin);
        } catch {
            // Ignore invalid URL strings
        }
    }
    return Array.from(origins);
}

export const auth = betterAuth({
    baseURL:
        process.env.BETTER_AUTH_URL ||
        process.env.NEXT_PUBLIC_APP_URL ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
            : process.env.VERCEL_URL
                ? `https://${process.env.VERCEL_URL}`
                : "http://localhost:3000"),
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    trustedOrigins: getTrustedOrigins(),
    user: {
        additionalFields: {
            cvUrl: {
                type: "string",
                required: false,
            },
            cvName: {
                type: "string",
                required: false,
            },
            bio: {
                type: "string",
                required: false,
            },
            role: {
                type: "string",
                required: false,
                defaultValue: "VIEWER",
                input: false,
            },
        },
    },
    session: {
        expiresIn: 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // 1 day
    },
    emailAndPassword: {
        enabled: true,
        disableSignUp: true,
        resetPasswordTokenExpiresIn: 3600 * 24, // 24 hours
        autoSignIn: true,
        sendResetPassword: async ({ user, url }) => {
            if (!process.env.RESEND_API_KEY) {
                console.warn("⚠️ RESEND_API_KEY not set. Password reset email skipped for:", user.email);
                return;
            }

            try {
                const { error } = await resend.emails.send({
                    from: fromEmail,
                    to: user.email,
                    subject: "MAHMOUD.DEV // Password Reset Protocol",
                    html: recoveryEmailTemplate(url),
                });
                if (error) {
                    console.error("[RESET] Resend returned error:", error);
                }
            } catch (error) {
                console.error("[RESET] Failed to send recovery email:", error);
            }
        },
    },
    databaseHooks: {
        session: {
            create: {
                after: async (session) => {
                    try {
                        await prisma.securityLog.create({
                            data: {
                                event: "ADMIN_LOGIN",
                                level: "SUCCESS",
                                details: `Session active for user_id: ${session.userId}`,
                            },
                        });
                    } catch {
                        console.error("Failed to log login event");
                    }
                },
            },
            delete: {
                after: async () => {
                    try {
                        await prisma.securityLog.create({
                            data: {
                                event: "ADMIN_LOGOUT",
                                level: "INFO",
                                details: `Session terminated manually by user or expired.`,
                            },
                        });
                    } catch {
                        console.error("Failed to log logout event");
                    }
                },
            },
        },
    },
    plugins: [
        magicLink({
            disableSignUp: true,
            sendMagicLink: async ({ email, url }) => {
                if (!process.env.RESEND_API_KEY) {
                    console.warn("⚠️ RESEND_API_KEY not set. Magic Link email skipped for:", email);
                    return;
                }

                try {
                    const { error } = await resend.emails.send({
                        from: fromEmail,
                        to: email,
                        subject: "MAHMOUD.DEV // Magic Link Login",
                        html: magicLinkEmailTemplate(url),
                    });
                    if (error) {
                        console.error("Magic link Resend error:", error);
                    }
                } catch (error) {
                    console.error("Failed to send magic link email via Resend:", error);
                }
            },
        }),
    ],
});
