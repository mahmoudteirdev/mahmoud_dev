import { describe, it, expect } from 'vitest'
import { contactSchema } from '@/lib/validations/contact'
import { projectSchema } from '@/lib/validations/project'
import { experienceSchema } from '@/lib/validations/experience'
import { siteSettingsSchema } from '@/lib/validations/settings'
import { escapeHtml, contactEmailTemplate } from '@/lib/email-templates'

describe('Validation Schemas', () => {
    it('validates contact form input', () => {
        expect(
            contactSchema.safeParse({
                name: 'Mahmoud',
                email: 'mahmoud@example.com',
                message: 'Hello, I would like to collaborate on a project.',
            }).success
        ).toBe(true)

        expect(
            contactSchema.safeParse({
                name: '',
                email: 'not-an-email',
                message: 'short',
            }).success
        ).toBe(false)
    })

    it('validates project URLs and tags', () => {
        expect(
            projectSchema.safeParse({
                title: 'Portfolio OS',
                description: 'Brutalist portfolio platform',
                liveUrl: 'https://mahmoud-teir.vercel.app',
                githubUrl: '',
                tags: ['Next.js', 'Prisma'],
            }).success
        ).toBe(true)

        expect(
            projectSchema.safeParse({
                title: 'Bad Project',
                description: 'Invalid URL',
                liveUrl: 'javascript:alert(1)',
            }).success
        ).toBe(false)
    })

    it('requires endDate when experience is not current', () => {
        expect(
            experienceSchema.safeParse({
                company: 'Acme',
                role: 'Engineer',
                startDate: '2024-01-01',
                current: false,
                endDate: null,
            }).success
        ).toBe(false)

        expect(
            experienceSchema.safeParse({
                company: 'Acme',
                role: 'Engineer',
                startDate: '2024-01-01',
                current: true,
                endDate: null,
            }).success
        ).toBe(true)
    })

    it('rejects javascript: URLs in siteSettingsSchema', () => {
        expect(
            siteSettingsSchema.safeParse({
                githubUrl: 'https://github.com/mahmoudteirdev',
                twitterUrl: '#',
            }).success
        ).toBe(true)

        expect(
            siteSettingsSchema.safeParse({
                githubUrl: 'javascript:alert(1)',
            }).success
        ).toBe(false)
    })
})

describe('Email Template Escaping', () => {
    it('escapes HTML special characters', () => {
        const escaped = escapeHtml('<script>alert("xss")</script>')
        expect(escaped).not.toContain('<script>')
        expect(escaped).toContain('&lt;script&gt;')

        const html = contactEmailTemplate('<img src=x onerror=alert(1)>', 'a@b.com', '<b>hi</b>')
        expect(html).not.toContain('<img src=x')
        expect(html).not.toContain('<b>hi</b>')
    })
})
