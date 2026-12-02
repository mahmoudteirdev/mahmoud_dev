"use server"

import prisma from "@/lib/db"
import { revalidatePath, updateTag } from "next/cache"
import { CACHE_TAGS } from "@/lib/queries"
import { requireAdmin } from "@/lib/auth-helpers"
import { projectSchema } from "@/lib/validations/project"

export async function createProject(data: FormData) {
    try {
        await requireAdmin()

        const tagsString = data.get("tags") as string
        const parsed = projectSchema.safeParse({
            title: data.get("title"),
            description: data.get("description"),
            liveUrl: data.get("liveUrl") || undefined,
            githubUrl: data.get("githubUrl") || undefined,
            image: data.get("image") || undefined,
            tags: tagsString ? tagsString.split(",").map(t => t.trim()).filter(Boolean) : [],
            featured: data.get("featured") === "true",
            order: Number(data.get("order") || 0)
        })

        if (!parsed.success) {
            return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" }
        }

        const project = await prisma.project.create({
            data: parsed.data
        })

        await prisma.securityLog.create({
            data: {
                event: 'CREATE_PROJECT',
                level: 'INFO',
                details: `Project "${parsed.data.title}" created.`,
            }
        })

        revalidatePath("/projects")
        revalidatePath("/")
        revalidatePath("/admin/projects")
        revalidatePath("/admin/dashboard")
        updateTag(CACHE_TAGS.PROJECTS)
        return { success: true, project }
    } catch (error) {
        console.error("Failed to create project:", error)
        return { success: false, error: error instanceof Error ? error.message : "Failed to create project" }
    }
}

export async function updateProject(id: string, data: FormData) {
    try {
        await requireAdmin()

        const tagsString = data.get("tags") as string
        const parsed = projectSchema.safeParse({
            title: data.get("title"),
            description: data.get("description"),
            liveUrl: data.get("liveUrl") || undefined,
            githubUrl: data.get("githubUrl") || undefined,
            image: data.get("image") || undefined,
            tags: tagsString ? tagsString.split(",").map(t => t.trim()).filter(Boolean) : [],
            featured: data.get("featured") === "true",
            order: Number(data.get("order") || 0)
        })

        if (!parsed.success) {
            return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" }
        }

        const project = await prisma.project.update({
            where: { id },
            data: parsed.data
        })

        await prisma.securityLog.create({
            data: {
                event: 'UPDATE_PROJECT',
                level: 'INFO',
                details: `Project "${project.title}" updated.`,
            }
        })

        revalidatePath("/projects")
        revalidatePath(`/project/${id}`)
        revalidatePath("/")
        revalidatePath("/admin/projects")
        revalidatePath("/admin/dashboard")
        updateTag(CACHE_TAGS.PROJECTS)
        return { success: true, project }
    } catch (error) {
        console.error("Failed to update project:", error)
        return { success: false, error: error instanceof Error ? error.message : "Failed to update project" }
    }
}

export async function deleteProject(id: string) {
    try {
        await requireAdmin()

        const project = await prisma.project.delete({
            where: { id }
        })

        await prisma.securityLog.create({
            data: {
                event: 'DELETE_PROJECT',
                level: 'WARNING',
                details: `Project "${project.title}" deleted.`,
            }
        })

        revalidatePath("/projects")
        revalidatePath("/")
        revalidatePath("/admin/projects")
        revalidatePath("/admin/dashboard")
        updateTag(CACHE_TAGS.PROJECTS)
        return { success: true }
    } catch (error) {
        console.error("Failed to delete project:", error)
        return { success: false, error: error instanceof Error ? error.message : "Failed to delete project" }
    }
}
