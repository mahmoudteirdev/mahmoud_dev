import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getAdminSession } from '@/lib/auth-helpers'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_STREAM_DURATION_MS = 25000

export async function GET(req: NextRequest) {
    const session = await getAdminSession(req.headers)
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let active = true
    let interval: ReturnType<typeof setInterval> | null = null
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null

    const cleanup = () => {
        active = false
        if (interval) {
            clearInterval(interval)
            interval = null
        }
        if (timeoutHandle) {
            clearTimeout(timeoutHandle)
            timeoutHandle = null
        }
    }

    const stream = new ReadableStream({
        async start(controller) {
            const encoder = new TextEncoder()

            const send = (payload: unknown) => {
                if (!active) return
                try {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`))
                } catch {
                    cleanup()
                }
            }

            send({ type: 'connected', message: 'SSE_STREAM_ACTIVE // AUTH_VERIFIED' })

            let lastTimestamp = new Date()

            // Emit the latest 15 real audit log entries on initial connect
            try {
                const recentLogs = await prisma.securityLog.findMany({
                    orderBy: { timestamp: 'desc' },
                    take: 15,
                })

                if (recentLogs.length > 0) {
                    const chronological = [...recentLogs].reverse()
                    lastTimestamp = chronological[chronological.length - 1].timestamp
                    for (const log of chronological) {
                        send({ type: 'log', data: log })
                    }
                }
            } catch (error) {
                console.error('SSE initial log fetch error:', error)
            }

            // Poll PostgreSQL every 3 seconds for new audit logs
            interval = setInterval(async () => {
                if (!active) {
                    cleanup()
                    return
                }

                try {
                    const newLogs = await prisma.securityLog.findMany({
                        where: {
                            timestamp: {
                                gt: lastTimestamp,
                            },
                        },
                        orderBy: {
                            timestamp: 'asc',
                        },
                    })

                    if (newLogs.length > 0) {
                        lastTimestamp = newLogs[newLogs.length - 1].timestamp
                        for (const log of newLogs) {
                            send({ type: 'log', data: log })
                        }
                    } else {
                        send({ type: 'heartbeat', timestamp: new Date().toISOString() })
                    }
                } catch (error) {
                    console.error('SSE Polling Error:', error)
                }
            }, 3000)

            // Rotate cleanly before Vercel serverless function timeout so client reconnects seamlessly
            timeoutHandle = setTimeout(() => {
                send({ type: 'cycle' })
                cleanup()
                try {
                    controller.close()
                } catch {
                    // Already closed
                }
            }, MAX_STREAM_DURATION_MS)

            req.signal.addEventListener('abort', cleanup)
        },
        cancel() {
            cleanup()
        },
    })

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
            'X-Accel-Buffering': 'no',
        },
    })
}
