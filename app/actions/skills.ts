"use server"

import prisma from "@/lib/db"
import { revalidatePath, updateTag } from "next/cache"
import { CACHE_TAGS } from "@/lib/queries"
import { requireAdmin } from "@/lib/auth-helpers"
import { skillSchema } from "@/lib/validations/skill"

export async function getSkills() {
    return prisma.skill.findMany({ orderBy: { order: "asc" } })
}

export async function createSkill(data: FormData) {
    try {
        await requireAdmin()

        const parsed = skillSchema.safeParse({
            name: data.get("name"),
            category: data.get("category"),
            order: Number(data.get("order") || 0),
        })

        if (!parsed.success) {
            const firstMsg = parsed.error.issues[0]?.message || "Validation failed"
            return { success: false, error: firstMsg }
        }

        const skill = await prisma.skill.create({ data: parsed.data })

        await prisma.securityLog.create({
            data: {
                event: 'CREATE_SKILL',
                level: 'INFO',
                details: `Skill "${skill.name}" created.`,
            }
        })
        revalidatePath("/admin/skills")
        revalidatePath("/admin/dashboard")
        revalidatePath("/")
        updateTag(CACHE_TAGS.SKILLS)
        return { success: true, skill }
    } catch (error) {
        console.error("Failed to create skill:", error)
        return { success: false, error: error instanceof Error ? error.message : "Failed to create skill" }
    }
}

export async function updateSkill(id: string, data: FormData) {
    try {
        await requireAdmin()

        const parsed = skillSchema.safeParse({
            name: data.get("name"),
            category: data.get("category"),
            order: Number(data.get("order") || 0),
        })

        if (!parsed.success) {
            const firstMsg = parsed.error.issues[0]?.message || "Validation failed"
            return { success: false, error: firstMsg }
        }

        const skill = await prisma.skill.update({
            where: { id },
            data: parsed.data,
        })

        await prisma.securityLog.create({
            data: {
                event: 'UPDATE_SKILL',
                level: 'INFO',
                details: `Skill "${skill.name}" updated.`,
            }
        })
        revalidatePath("/admin/skills")
        revalidatePath("/admin/dashboard")
        revalidatePath("/")
        updateTag(CACHE_TAGS.SKILLS)
        return { success: true, skill }
    } catch (error) {
        console.error("Failed to update skill:", error)
        return { success: false, error: error instanceof Error ? error.message : "Failed to update skill" }
    }
}

export async function deleteSkill(id: string) {
    try {
        await requireAdmin()
        const skill = await prisma.skill.delete({ where: { id } })

        await prisma.securityLog.create({
            data: {
                event: 'DELETE_SKILL',
                level: 'WARNING',
                details: `Skill "${skill.name}" deleted.`,
            }
        })
        revalidatePath("/admin/skills")
        revalidatePath("/admin/dashboard")
        revalidatePath("/")
        updateTag(CACHE_TAGS.SKILLS)
        return { success: true }
    } catch (error) {
        console.error("Failed to delete skill:", error)
        return { success: false, error: error instanceof Error ? error.message : "Failed to delete skill" }
    }
}
