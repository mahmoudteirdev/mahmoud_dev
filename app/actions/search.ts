'use server'

import prisma from '@/lib/db'

type SearchResult = {
    id: string
    title: string
    type: 'PROJECT' | 'EXPERIENCE' | 'SKILL'
    href: string
}

export async function searchAll(query: string): Promise<SearchResult[]> {
    if (!query || query.trim().length === 0) return []

    const searchTerm = query.trim()
    const lowerSearchTerm = searchTerm.toLowerCase()

    try {
        const [allProjects, experiences, skills] = await Promise.all([
            prisma.project.findMany({
                select: { id: true, title: true, description: true, tags: true },
            }),
            prisma.experience.findMany({
                where: {
                    OR: [
                        { company: { contains: searchTerm, mode: 'insensitive' } },
                        { role: { contains: searchTerm, mode: 'insensitive' } },
                        { description: { contains: searchTerm, mode: 'insensitive' } }
                    ]
                },
                select: { id: true, role: true, company: true },
                take: 5
            }),
            prisma.skill.findMany({
                where: {
                    name: { contains: searchTerm, mode: 'insensitive' }
                },
                select: { id: true, name: true },
                take: 5
            })
        ])

        const projects = allProjects
            .filter(
                (p) =>
                    p.title.toLowerCase().includes(lowerSearchTerm) ||
                    p.description.toLowerCase().includes(lowerSearchTerm) ||
                    p.tags.some((t) => t.toLowerCase().includes(lowerSearchTerm))
            )
            .slice(0, 5)

        const results: SearchResult[] = [
            ...projects.map(p => ({
                id: p.id,
                title: p.title,
                type: 'PROJECT' as const,
                href: `/project/${p.id}`
            })),
            ...experiences.map(e => ({
                id: e.id,
                title: `${e.role} at ${e.company}`,
                type: 'EXPERIENCE' as const,
                href: '/#experience'
            })),
            ...skills.map(s => ({
                id: s.id,
                title: s.name,
                type: 'SKILL' as const,
                href: '/#stack'
            }))
        ]

        return results.sort((a, b) => a.title.localeCompare(b.title)).slice(0, 10)

    } catch (error) {
        console.error("Failed to perform global search:", error)
        return []
    }
}
