"use server"

import prisma from "@/lib/db"
import { revalidatePath, updateTag } from "next/cache"
import { CACHE_TAGS } from "@/lib/queries"
import { requireAdmin } from "@/lib/auth-helpers"
import { experienceSchema } from "@/lib/validations/experience"

export async function getExperience() {
    return prisma.experience.findMany({ orderBy: { order: "asc" } })
}

export async function createExperience(data: FormData) {
    try {
        await requireAdmin()

        const parsed = experienceSchema.safeParse({
            company: data.get("company"),
            role: data.get("role"),
            startDate: data.get("startDate"),
            endDate: data.get("endDate") || null,
            current: data.get("current") === "true",
            description: data.get("description") || "",
            order: Number(data.get("order") || 0)
        })

        if (!parsed.success) {
            return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" }
        }

        const experience = await prisma.experience.create({
            data: parsed.data,
        })

        await prisma.securityLog.create({
            data: {
                event: 'CREATE_EXPERIENCE',
                level: 'INFO',
                details: `Experience "${experience.role} at ${experience.company}" created.`,
            }
        })

        revalidatePath("/admin/experience")
        revalidatePath("/admin/dashboard")
        revalidatePath("/")
        updateTag(CACHE_TAGS.EXPERIENCES)
        return { success: true, experience }
    } catch (error) {
        console.error("Failed to create experience:", error)
        return { success: false, error: error instanceof Error ? error.message : "Failed to create experience" }
    }
}

export async function updateExperience(id: string, data: FormData) {
    try {
        await requireAdmin()

        const parsed = experienceSchema.safeParse({
            company: data.get("company"),
            role: data.get("role"),
            startDate: data.get("startDate"),
            endDate: data.get("endDate") || null,
            current: data.get("current") === "true",
            description: data.get("description") || "",
            order: Number(data.get("order") || 0)
        })

        if (!parsed.success) {
            return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" }
        }

        const experience = await prisma.experience.update({
            where: { id },
            data: parsed.data,
        })

        await prisma.securityLog.create({
            data: {
                event: 'UPDATE_EXPERIENCE',
                level: 'INFO',
                details: `Experience "${experience.role} at ${experience.company}" updated.`,
            }
        })

        revalidatePath("/admin/experience")
        revalidatePath("/admin/dashboard")
        revalidatePath("/")
        updateTag(CACHE_TAGS.EXPERIENCES)
        return { success: true, experience }
    } catch (error) {
        console.error("Failed to update experience:", error)
        return { success: false, error: error instanceof Error ? error.message : "Failed to update experience" }
    }
}

export async function deleteExperience(id: string) {
    try {
        await requireAdmin()
        const experience = await prisma.experience.delete({ where: { id } })

        await prisma.securityLog.create({
            data: {
                event: 'DELETE_EXPERIENCE',
                level: 'WARNING',
                details: `Experience "${experience.role} at ${experience.company}" deleted.`,
            }
        })

        revalidatePath("/admin/experience")
        revalidatePath("/admin/dashboard")
        revalidatePath("/")
        updateTag(CACHE_TAGS.EXPERIENCES)
        return { success: true }
    } catch (error) {
        console.error("Failed to delete experience:", error)
        return { success: false, error: error instanceof Error ? error.message : "Failed to delete experience" }
    }
}
