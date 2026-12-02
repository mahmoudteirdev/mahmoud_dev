import Link from 'next/link'
import { ArrowLeft, Terminal } from 'lucide-react'

export default function NotFound() {
    return (
        <div className="min-h-screen bg-white text-black font-mono flex items-center justify-center p-6">
            <div className="max-w-xl w-full bg-white border-4 border-black p-8 md:p-12 neo-shadow">
                <div className="inline-flex items-center gap-2 bg-black text-neon px-3 py-1 text-xs font-black uppercase mb-6">
                    <Terminal size={14} />
                    ERROR_404
                </div>
                <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none mb-4">
                    NODE_NOT_FOUND
                </h1>
                <p className="font-bold uppercase text-sm md:text-base border-l-4 border-black pl-4 mb-8">
                    The requested sector does not exist or has been relocated.
                </p>
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 bg-neon border-4 border-black px-6 py-3 font-black uppercase text-sm neo-shadow-sm hover:translate-y-0.5 hover:shadow-none transition-all"
                >
                    <ArrowLeft size={16} className="stroke-[3]" />
                    Return_To_Root
                </Link>
            </div>
        </div>
    )
}
