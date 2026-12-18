'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Terminal, Download, Menu, X, Search, Sparkles } from 'lucide-react'

export default function Navbar({
    cvUrl,
    siteSettings
}: {
    cvUrl?: string | null,
    siteSettings?: any
}) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 bg-white border-b-4 border-black">
            <div className="max-w-[1440px] mx-auto px-4 md:px-6 h-20 md:h-24 flex items-center justify-between gap-3 lg:gap-4">
                <Link
                    href="/"
                    className="flex items-center gap-2 border-4 border-black bg-neon px-3 py-2 md:px-4 neo-shadow-sm hover:translate-y-0.5 hover:shadow-none transition-[transform,box-shadow] z-50 shrink-0"
                >
                    <Terminal className="w-6 h-6 stroke-[3px]" aria-hidden="true" />
                    <span className="text-lg sm:text-xl md:text-2xl font-extrabold tracking-tighter uppercase whitespace-nowrap">Mahmoud.Dev</span>
                </Link>

                {/* Mobile & Tablet Menu Toggle Button */}
                <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={isMobileMenuOpen}
                    aria-controls="mobile-nav-menu"
                    className="lg:hidden border-4 border-black p-2 bg-white neo-shadow-sm active:translate-y-1 active:shadow-none transition-[transform,box-shadow] z-50 relative shrink-0"
                >
                    {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>

                {/* Desktop Navigation */}
                <nav aria-label="Primary" className="hidden lg:flex items-center gap-5 xl:gap-8 bg-black text-white px-5 xl:px-8 py-3 border-4 border-black">
                    {['Work', 'Stack', 'Bio', 'Contact'].map((item) => (
                        <Link
                            key={item}
                            href={`/#${item.toLowerCase()}`}
                            className="text-sm font-bold uppercase hover:text-neon transition-colors whitespace-nowrap"
                        >
                            {item}
                        </Link>
                    ))}
                    <button
                        type="button"
                        onClick={() => window.dispatchEvent(new Event('open-command-palette'))}
                        className="flex items-center gap-2 text-sm font-bold uppercase text-[#adff2f] hover:text-white transition-colors border-l-2 border-gray-800 pl-5 xl:pl-6 whitespace-nowrap"
                    >
                        Search <Search size={16} className="stroke-[3]" aria-hidden="true" /> <span className="hidden xl:inline-block text-xs opacity-60 ml-1 border-2 border-gray-800 px-1">CMD+K</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => window.dispatchEvent(new Event('open-portfolio-ai'))}
                        className="flex items-center gap-1.5 text-xs font-black uppercase bg-neon text-black px-3 py-1 border-2 border-neon hover:bg-white hover:border-white transition-colors whitespace-nowrap shrink-0"
                    >
                        <Sparkles size={14} className="stroke-[2.5]" aria-hidden="true" /> Ask_AI
                    </button>
                </nav>

                {/* Desktop CV Button */}
                <div className="hidden lg:flex items-center gap-4 shrink-0">
                    {cvUrl ? (
                        <a
                            href="/api/download-cv"
                            className="bg-white border-4 border-black px-4 xl:px-6 py-2 text-sm xl:text-base font-bold uppercase neo-shadow-sm hover:translate-y-1 hover:shadow-none transition-[transform,box-shadow] flex items-center gap-2 whitespace-nowrap"
                        >
                            Download_CV <Download size={16} />
                        </a>
                    ) : (
                        <button disabled className="bg-gray-200 text-gray-400 border-4 border-gray-400 px-4 xl:px-6 py-2 text-sm xl:text-base font-bold uppercase flex items-center gap-2 cursor-not-allowed whitespace-nowrap">
                            Resume_Unavailable
                        </button>
                    )}
                </div>
            </div>

            {/* Mobile & Tablet Menu Dropdown */}
            {isMobileMenuOpen && (
                <div id="mobile-nav-menu" className="lg:hidden absolute top-full left-0 w-full bg-white border-b-4 border-black flex flex-col shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                    <nav aria-label="Mobile" className="flex flex-col border-b-4 border-black bg-black text-white p-4 gap-4">
                        <div className="grid grid-cols-2 gap-3 pb-4 border-b-2 border-gray-800">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsMobileMenuOpen(false)
                                    window.dispatchEvent(new Event('open-command-palette'))
                                }}
                                className="flex items-center justify-between text-sm font-bold uppercase text-[#adff2f] hover:text-white transition-colors border-2 border-gray-800 px-3 py-2"
                            >
                                Search OS <Search size={16} className="stroke-[3]" />
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsMobileMenuOpen(false)
                                    window.dispatchEvent(new Event('open-portfolio-ai'))
                                }}
                                className="flex items-center justify-center gap-1.5 text-sm font-black uppercase bg-neon text-black px-3 py-2 border-2 border-neon"
                            >
                                <Sparkles size={15} className="stroke-[2.5]" /> Ask_AI
                            </button>
                        </div>
                        {['Work', 'Stack', 'Bio', 'Contact'].map((item) => (
                            <Link
                                key={item}
                                href={`/#${item.toLowerCase()}`}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="text-lg font-bold uppercase hover:text-neon transition-colors"
                            >
                                {item}
                            </Link>
                        ))}
                    </nav>
                    <div className="p-4 bg-neon flex justify-center">
                        {cvUrl ? (
                            <a
                                href="/api/download-cv"
                                className="bg-white border-4 border-black px-6 py-3 font-bold uppercase neo-shadow-sm active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 w-full"
                            >
                                Download_CV <Download size={16} />
                            </a>
                        ) : (
                            <button disabled className="bg-gray-200 text-gray-400 border-4 border-gray-400 px-6 py-3 font-bold uppercase flex items-center justify-center gap-2 w-full cursor-not-allowed">
                                Resume_Unavailable
                            </button>
                        )}
                    </div>
                </div>
            )}
        </header>
    )
}
