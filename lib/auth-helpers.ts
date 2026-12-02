import { auth } from "@/lib/auth"
import prisma from "@/lib/db"
import { headers } from "next/headers"

function getAdminEmails(): string[] {
    const raw = process.env.ADMIN_EMAIL || ""
    return raw
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)
}

export function isAdminUser(user?: { email?: string | null; role?: string | null } | null): boolean {
    if (!user) return false
    if (user.role?.toUpperCase() === "ADMIN") return true

    const adminEmails = getAdminEmails()
    if (user.email && adminEmails.includes(user.email.toLowerCase())) {
        return true
    }

    return false
}

export async function getAdminSession(requestHeaders?: Headers) {
    const resolvedHeaders = requestHeaders ?? (await headers())
    const session = await auth.api.getSession({ headers: resolvedHeaders })

    if (!session?.user) {
        return null
    }

    if (!isAdminUser(session.user as { email?: string | null; role?: string | null })) {
        return null
    }

    // Ensure ADMIN_EMAIL users are persisted with ADMIN role in the database
    if ((session.user as { role?: string | null }).role?.toUpperCase() !== "ADMIN") {
        try {
            await prisma.user.update({
                where: { id: session.user.id },
                data: { role: "ADMIN" },
            })
        } catch (err) {
            console.warn("Failed to persist ADMIN role for user:", err)
        }
    }

    return session
}

export async function requireAdmin(requestHeaders?: Headers) {
    const resolvedHeaders = requestHeaders ?? (await headers())
    const session = await auth.api.getSession({ headers: resolvedHeaders })

    if (!session?.user) {
        throw new Error("Unauthorized")
    }

    if (!isAdminUser(session.user as { email?: string | null; role?: string | null })) {
        throw new Error("Forbidden: Admin access required")
    }

    if ((session.user as { role?: string | null }).role?.toUpperCase() !== "ADMIN") {
        try {
            await prisma.user.update({
                where: { id: session.user.id },
                data: { role: "ADMIN" },
            })
        } catch (err) {
            console.warn("Failed to persist ADMIN role for user:", err)
        }
    }

    return session
}
