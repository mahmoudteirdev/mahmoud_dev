'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error('Unhandled application error:', error)
    }, [error])

    return (
        <div className="min-h-screen bg-white text-black font-mono flex items-center justify-center p-6">
            <div className="max-w-xl w-full bg-white border-4 border-black p-8 md:p-12 neo-shadow">
                <div className="inline-flex items-center gap-2 bg-red-600 text-white px-3 py-1 text-xs font-black uppercase mb-6">
                    <AlertTriangle size={14} />
                    SYSTEM_EXCEPTION
                </div>
                <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-none mb-4">
                    RUNTIME_FAILURE
                </h1>
                <p className="font-bold uppercase text-sm border-l-4 border-black pl-4 mb-8">
                    An unexpected error interrupted execution. You can retry the operation or return home.
                </p>
                <div className="flex flex-wrap gap-4">
                    <button
                        onClick={() => reset()}
                        className="inline-flex items-center gap-2 bg-neon border-4 border-black px-6 py-3 font-black uppercase text-sm neo-shadow-sm hover:translate-y-0.5 hover:shadow-none transition-all"
                    >
                        <RotateCcw size={16} className="stroke-[3]" />
                        Retry_Protocol
                    </button>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 bg-black text-white border-4 border-black px-6 py-3 font-black uppercase text-sm hover:bg-white hover:text-black transition-colors"
                    >
                        Return_Home
                    </Link>
                </div>
            </div>
        </div>
    )
}
