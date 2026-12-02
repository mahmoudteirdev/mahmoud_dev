import { NextResponse } from 'next/server'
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
    try {
        // Fetch the active owner CV directly from DB to prevent SSRF
        const owner = await prisma.user.findFirst({
            where: { cvUrl: { not: null } },
            orderBy: { updatedAt: 'desc' },
            select: { cvUrl: true, cvName: true },
        })

        if (!owner?.cvUrl) {
            return new NextResponse('CV not found', { status: 404 })
        }

        if (!isAllowedCvUrl(owner.cvUrl)) {
            return new NextResponse('Invalid CV source', { status: 403 })
        }

        const response = await fetch(owner.cvUrl)

        if (!response.ok) {
            return new NextResponse('Failed to fetch file', { status: 502 })
        }

        const contentType = response.headers.get('content-type') || 'application/pdf'
        const rawName = owner.cvName || 'resume.pdf'
        const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_')
        const buffer = await response.arrayBuffer()

        return new NextResponse(buffer, {
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': `attachment; filename="${safeName}"`,
                'Cache-Control': 'no-cache',
            },
        })
    } catch {
        return new NextResponse('Download failed', { status: 500 })
    }
}
