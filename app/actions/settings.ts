"use server"

import prisma from "@/lib/db"
import { revalidatePath, updateTag } from "next/cache"
import { CACHE_TAGS } from "@/lib/queries"
import { requireAdmin } from "@/lib/auth-helpers"
import { siteSettingsSchema, type SiteSettingsInput } from "@/lib/validations/settings"

const SETTINGS_ID = "global"

export async function getSiteSettings() {
    try {
        const settings = await prisma.siteSettings.findUnique({
            where: { id: SETTINGS_ID }
        })

        if (!settings) {
            return await prisma.siteSettings.create({
                data: { id: SETTINGS_ID }
            })
        }

        return settings
    } catch (error) {
        console.error("Error fetching site settings:", error)
        return null
    }
}

export async function updateSiteSettings(data: SiteSettingsInput) {
    try {
        await requireAdmin()
    } catch (e) {
        return { success: false, error: e instanceof Error ? e.message : "Unauthorized" }
    }

    const parsed = siteSettingsSchema.safeParse(data)
    if (!parsed.success) {
        return {
            success: false,
            error: parsed.error.issues[0]?.message || "Invalid settings data",
        }
    }

    try {
        const settings = await prisma.siteSettings.upsert({
            where: { id: SETTINGS_ID },
            update: parsed.data,
            create: {
                id: SETTINGS_ID,
                ...parsed.data
            }
        })

        await prisma.securityLog.create({
            data: {
                event: 'UPDATE_SETTINGS',
                level: 'INFO',
                details: `Site settings updated by admin.`,
            }
        })

        revalidatePath("/")
        revalidatePath("/projects")
        revalidatePath("/admin/settings")
        updateTag(CACHE_TAGS.SITE_SETTINGS)
        return { success: true, settings }
    } catch (error) {
        console.error("Site settings update error:", error)
        return { success: false, error: "Failed to update site settings" }
    }
}
