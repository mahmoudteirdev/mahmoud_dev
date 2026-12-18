'use client'

import { useCallback, useRef, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'

const EXIT_DURATION_MS = 160

export function Modal({ children }: { children: React.ReactNode }) {
    const overlay = useRef<HTMLDivElement>(null)
    const wrapper = useRef<HTMLDivElement>(null)
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isClosingRef = useRef(false)
    const [phase, setPhase] = useState<'entering' | 'open' | 'closing'>('entering')
    const router = useRouter()

    const onDismiss = useCallback(() => {
        if (isClosingRef.current) return
        isClosingRef.current = true
        setPhase('closing')

        const reduced =
            typeof window !== 'undefined' &&
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

        closeTimer.current = setTimeout(() => {
            router.back()
        }, reduced ? 80 : EXIT_DURATION_MS)
    }, [router])

    const onClick = useCallback(
        (e: React.MouseEvent) => {
            if (e.target === overlay.current) {
                onDismiss()
            }
        },
        [onDismiss]
    )

    const onKeyDown = useCallback(
        (e: KeyboardEvent) => {
            if (e.key === 'Escape') onDismiss()
        },
        [onDismiss]
    )

    useEffect(() => {
        const raf = requestAnimationFrame(() => {
            setPhase('open')
        })
        document.addEventListener('keydown', onKeyDown)
        document.body.style.overflow = 'hidden'

        return () => {
            cancelAnimationFrame(raf)
            if (closeTimer.current) clearTimeout(closeTimer.current)
            document.removeEventListener('keydown', onKeyDown)
            document.body.style.overflow = 'unset'
        }
    }, [onKeyDown])

    return (
        <div
            ref={overlay}
            data-state={phase}
            className="modal-backdrop fixed inset-0 z-[100] bg-black/75 flex items-center justify-center p-4 sm:p-8"
            onClick={onClick}
        >
            <div
                ref={wrapper}
                role="dialog"
                aria-modal="true"
                aria-label="Project details"
                data-state={phase}
                className="modal-panel relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white border-4 border-black shadow-[12px_12px_0px_0px_rgba(173,255,47,0.6)]"
            >
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Close project details"
                    className="press-feedback sticky top-4 float-right mr-4 mt-4 z-[110] bg-black text-[#adff2f] p-2 hover:bg-[#adff2f] hover:text-black border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
                >
                    <X size={20} className="stroke-[3]" />
                </button>
                <div className="clear-both">
                    {children}
                </div>
            </div>
        </div>
    )
}
