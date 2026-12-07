import type { MetadataRoute } from 'next'
import prisma from '@/lib/db'

const BASE_URL =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : 'http://localhost:3000')

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    let projectEntries: MetadataRoute.Sitemap = []

    try {
        const projects = await prisma.project.findMany({
            select: { id: true, updatedAt: true },
        })
        projectEntries = projects.map((p) => ({
            url: `${BASE_URL}/project/${p.id}`,
            lastModified: p.updatedAt,
            changeFrequency: 'monthly',
            priority: 0.7,
        }))
    } catch {
        // Fallback if DB is unavailable during static analysis
    }

    return [
        {
            url: BASE_URL,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 1,
        },
        {
            url: `${BASE_URL}/projects`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        },
        ...projectEntries,
    ]
}
