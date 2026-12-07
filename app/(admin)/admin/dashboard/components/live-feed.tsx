'use client'

import React, { useEffect, useState, useRef } from 'react'
import { Terminal } from 'lucide-react'

type SecurityLog = {
    id: string
    event: string
    level: string
    details: string | null
    timestamp: string
}

type FeedEvent = {
    id: string
    timestamp: string
    content: string
    type: 'log' | 'system'
    level?: string
}

export default function LiveFeedTerminal() {
    const [events, setEvents] = useState<FeedEvent[]>(() => [{
        id: 'init',
        timestamp: new Date().toISOString(),
        content: 'CONNECTING TO /api/sse...',
        type: 'system'
    }])
    const [lastSync, setLastSync] = useState<string | null>(null)
    const [connected, setConnected] = useState(false)
    const seenIdsRef = useRef<Set<string>>(new Set())
    const endOfFeedRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        let isDisposed = false
        let reconnectTimer: ReturnType<typeof setTimeout> | null = null
        let eventSource: EventSource | null = null
        let retryDelay = 2000
        let hasConnectedOnce = false

        const connect = () => {
            if (isDisposed) return
            eventSource = new EventSource('/api/sse')

            eventSource.onopen = () => {
                retryDelay = 2000
                setConnected(true)
                setLastSync(new Date().toISOString())
            }

            eventSource.onmessage = (event) => {
                try {
                    const parsed = JSON.parse(event.data)

                    if (parsed.type === 'connected') {
                        setLastSync(new Date().toISOString())
                        if (!hasConnectedOnce) {
                            hasConnectedOnce = true
                            setEvents(prev => [...prev.slice(-49), {
                                id: 'sse-ready',
                                timestamp: new Date().toISOString(),
                                content: parsed.message,
                                type: 'system'
                            }])
                        }
                    } else if (parsed.type === 'heartbeat') {
                        setLastSync(parsed.timestamp)
                    } else if (parsed.type === 'cycle') {
                        // Serverless stream rotation — reconnect silently without error noise
                        eventSource?.close()
                        if (!isDisposed) {
                            reconnectTimer = setTimeout(connect, 300)
                        }
                    } else if (parsed.type === 'log') {
                        const logData = parsed.data as SecurityLog
                        setLastSync(new Date().toISOString())
                        if (seenIdsRef.current.has(logData.id)) return
                        seenIdsRef.current.add(logData.id)
                        setEvents(prev => [...prev.slice(-49), {
                            id: logData.id,
                            timestamp: logData.timestamp,
                            content: `[${logData.event}] ${logData.details || ''}`,
                            type: 'log',
                            level: logData.level
                        }])
                    }
                } catch (err) {
                    console.error("Failed to parse SSE message", err)
                }
            }

            eventSource.onerror = () => {
                eventSource?.close()
                setConnected(false)
                if (isDisposed) return

                setEvents(prev => [...prev.slice(-49), {
                    id: `err-${Date.now()}`,
                    timestamp: new Date().toISOString(),
                    content: `SSE CONNECTION LOST. RETRYING IN ${Math.round(retryDelay / 1000)}S...`,
                    type: 'system',
                    level: 'WARNING'
                }])

                reconnectTimer = setTimeout(() => {
                    retryDelay = Math.min(retryDelay * 2, 30000)
                    connect()
                }, retryDelay)
            }
        }

        connect()

        return () => {
            isDisposed = true
            if (reconnectTimer) clearTimeout(reconnectTimer)
            eventSource?.close()
        }
    }, [])

    useEffect(() => {
        if (endOfFeedRef.current) {
            endOfFeedRef.current.scrollIntoView({ behavior: 'smooth' })
        }
    }, [events])

    return (
        <div className="bg-black border-4 border-black text-[#adff2f] p-4 md:p-6 font-mono text-sm uppercase shadow-[8px_8px_0px_0px_rgba(173,255,47,0.5)] h-[320px] flex flex-col">
            <div className="flex items-center gap-3 mb-4 border-b-2 border-[#adff2f]/30 pb-4">
                <Terminal size={20} className="stroke-[3]" />
                <h3 className="font-extrabold tracking-widest text-[#adff2f]">Live_Security_Audit_Feed</h3>
                <div className="ml-auto flex items-center gap-3 text-[10px] font-bold">
                    <span className="opacity-70">
                        {lastSync
                            ? `SYNC: ${new Date(lastSync).toLocaleTimeString('en-US', { hour12: false })}`
                            : 'SYNCING...'}
                    </span>
                    <span
                        className={`inline-block w-3 h-3 ${connected ? 'bg-[#adff2f] animate-pulse' : 'bg-yellow-400'}`}
                        title={connected ? 'SSE Connected' : 'Reconnecting'}
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-[#adff2f] scrollbar-track-transparent">
                {events.map((evt) => {
                    const time = new Date(evt.timestamp).toLocaleTimeString('en-US', { hour12: false })
                    let colorClass = "text-[#adff2f]"

                    if (evt.type === 'system') colorClass = "text-white opacity-80"
                    if (evt.level === 'WARNING') colorClass = "text-yellow-400"
                    if (evt.level === 'DANGER' || evt.level === 'ERROR') colorClass = "text-red-500 font-bold"

                    return (
                        <div key={evt.id} className="flex gap-4">
                            <span className="opacity-50 shrink-0">[{time}]</span>
                            <span className={colorClass}>
                                {evt.content}
                            </span>
                        </div>
                    )
                })}
                <div ref={endOfFeedRef} />
            </div>
        </div>
    )
}
