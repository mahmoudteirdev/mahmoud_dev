import { NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import prisma from '@/lib/db'

const ALLOWED_CV_HOSTS = ['utfs.io', 'ufs.sh']

function isAllowedCvUrl(rawUrl: string): boolean {
    try {
        const parsed = new URL(rawUrl)
        if (parsed.protocol !== 'https:') return false
        const host = parsed.hostname.toLowerCase()
        return ALLOWED_CV_HOSTS.some(
            (allowed) => host === allowed || host.endsWith(`.${allowed}`)
        )
    } catch {
        return false
    }
}

export async function GET() {
    let outcome = 'error'
    try {
        // Fetch the active owner CV directly from DB to prevent SSRF
        const owner = await prisma.user.findFirst({
            where: { cvUrl: { not: null } },
            orderBy: { updatedAt: 'desc' },
            select: { cvUrl: true, cvName: true },
        })

        if (!owner?.cvUrl) {
            outcome = 'not_found'
            return new NextResponse('CV not found', { status: 404 })
        }

        if (!isAllowedCvUrl(owner.cvUrl)) {
            outcome = 'invalid_source'
            return new NextResponse('Invalid CV source', { status: 403 })
        }

        const response = await fetch(owner.cvUrl)

        if (!response.ok) {
            outcome = 'upstream_error'
            return new NextResponse('Failed to fetch file', { status: 502 })
        }

        const contentType = response.headers.get('content-type') || 'application/pdf'
        const rawName = owner.cvName || 'resume.pdf'
        const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_')
        const buffer = await response.arrayBuffer()

        outcome = 'success'
        return new NextResponse(buffer, {
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': `attachment; filename="${safeName}"`,
                'Cache-Control': 'no-cache',
            },
        })
    } catch {
        return new NextResponse('Download failed', { status: 500 })
    } finally {
        metric('cv.downloaded', 1, { outcome })
    }
}
