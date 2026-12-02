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

            // Send initial connection heartbeat
            send({ type: 'connected', message: 'SSE Connection Established' })

            // Keep track of the latest log timestamp we've sent
            let lastTimestamp = new Date()

            // Poll the database every 3 seconds for new logs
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
                        newLogs.forEach((log) => {
                            send({ type: 'log', data: log })
                        })
                    } else {
                        send({ type: 'heartbeat', timestamp: new Date().toISOString() })
                    }
                } catch (error) {
                    console.error('SSE Polling Error:', error)
                }
            }, 3000)

            // Close cleanly before Vercel serverless function timeout so EventSource reconnects seamlessly
            timeoutHandle = setTimeout(() => {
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
