"use server"

import prisma from "@/lib/db"
import { revalidatePath, updateTag } from "next/cache"
import { CACHE_TAGS } from "@/lib/queries"
import { requireAdmin } from "@/lib/auth-helpers"
import { profileSchema } from "@/lib/validations/profile"

export async function revalidateUserCache() {
    await requireAdmin()
    revalidatePath("/")
    revalidatePath("/admin/profile")
    updateTag(CACHE_TAGS.USER)
}

export async function updateAdminProfile(data: { name: string, email: string, bio?: string }) {
    let session;
    try {
        session = await requireAdmin()
    } catch (e) {
        return { success: false, error: e instanceof Error ? e.message : "Unauthorized" }
    }

    const parsed = profileSchema.safeParse(data)
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message || "Invalid profile data",
        }
    }

    try {
        await prisma.user.update({
            where: { id: session.user.id },
            data: {
                name: parsed.data.name,
                email: parsed.data.email,
                bio: parsed.data.bio
            }
        })

        await prisma.securityLog.create({
            data: {
                event: 'UPDATE_PROFILE',
                level: 'INFO',
                details: `Admin profile details updated.`,
            }
        })

        revalidatePath("/")
        revalidatePath("/admin/profile")
        updateTag(CACHE_TAGS.USER)
        return { success: true }
    } catch (error) {
        console.error("Profile update error:", error)
        return { success: false, error: "Failed to update profile" }
    }
}

export async function getProfileStats() {
    try {
        const adminUser = await prisma.user.findFirst({ orderBy: { updatedAt: 'desc' } })
        const projectCount = await prisma.project.count()

        return {
            memberSince: adminUser?.createdAt ? adminUser.createdAt.toISOString() : null,
            projectsLive: projectCount
        }
    } catch (e) {
        console.warn("Failed to fetch profile stats:", e)
        return { memberSince: null, projectsLive: 0 }
    }
}
