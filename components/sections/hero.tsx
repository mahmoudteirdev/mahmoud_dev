'use client'

import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

const HeroScene = dynamic(
    () => import('@/components/three/hero-scene').then((m) => m.HeroScene),
    {
        ssr: false,
        loading: () => (
            <div className="w-full h-[340px] lg:h-[380px] xl:h-[440px] border-4 border-black bg-white neo-shadow flex flex-col justify-between p-4 animate-pulse">
                <div className="h-4 w-40 bg-black/15" />
                <div className="h-32 w-32 mx-auto border-4 border-black/20" />
                <div className="h-4 w-28 bg-neon/50 self-end" />
            </div>
        ),
    }
);

export const Marquee = ({ text }: { text: string }) => (
    <div className="absolute top-0 left-0 w-full bg-black text-neon py-4 border-b-4 border-black overflow-hidden select-none">
        <div className="marquee flex gap-8">
            {[...Array(6)].map((_, i) => (
                <span key={i} className="text-2xl md:text-4xl font-extrabold uppercase italic shrink-0 whitespace-nowrap">
                    {text}
                </span>
            ))}
        </div>
    </div>
);

export const Hero = ({ siteSettings }: { siteSettings?: any }) => {
    const titleLines: string[] = siteSettings?.heroTitle
        ? siteSettings.heroTitle.split('\n').filter((l: string) => l.trim() !== '')
        : [];

    const hasExplicitHighlight = titleLines.some((line) => /^\*.*\*$/.test(line.trim()));

    const subtitle = siteSettings?.heroSubtitle || '';
    const marqueeText = siteSettings?.marqueeText || '';

    return (
        <section className="relative pt-20 pb-32 overflow-hidden border-b-4 border-black">
            <Marquee text={marqueeText} />

            <div className="max-w-7xl mx-auto px-6 mt-16 md:mt-20">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
                    <div className="md:col-span-7">
                        <motion.div
                            initial={{ rotate: 0, scale: 0.94 }}
                            animate={{ rotate: -2, scale: 1 }}
                            transition={{ delay: 0.15, duration: 0.4, type: 'spring' }}
                            className="inline-flex items-center gap-2 bg-neon border-4 border-black px-4 py-2 neo-shadow-sm mb-6"
                        >
                            <span className="w-2.5 h-2.5 bg-black inline-block" />
                            <span className="font-extrabold uppercase text-xs tracking-wider">
                                Open To Opportunities
                            </span>
                        </motion.div>

                        <div>
                            <h1 className="text-4xl sm:text-5xl md:text-5xl lg:text-7xl xl:text-8xl font-extrabold leading-[0.92] tracking-tighter uppercase mb-8 md:mb-10">
                                {titleLines.map((rawLine: string, i: number) => {
                                    const trimmed = rawLine.trim();
                                    const isExplicit = /^\*.*\*$/.test(trimmed);
                                    const isHighlighted = isExplicit || (!hasExplicitHighlight && i === 1);
                                    const displayLine = isExplicit ? trimmed.slice(1, -1) : rawLine;

                                    return (
                                        <span key={i}>
                                            {isHighlighted ? (
                                                <span className="bg-black text-neon px-3 md:px-4 inline-block">{displayLine}</span>
                                            ) : (
                                                displayLine
                                            )}
                                            {i < titleLines.length - 1 && <br />}
                                        </span>
                                    );
                                })}
                            </h1>
                        </div>

                        <div className="max-w-3xl border-l-[4px] md:border-l-[8px] border-black pl-5 md:pl-8 mt-6 md:mt-8">
                            <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold leading-snug mb-8 md:mb-10">
                                {subtitle}
                            </p>

                            <div className="flex flex-col sm:flex-row flex-wrap gap-4 md:gap-5">
                                <Link href="#work" className="bg-black text-white px-7 lg:px-10 py-4 lg:py-5 text-base lg:text-xl font-bold uppercase neo-shadow-hover transition-[transform,box-shadow] flex items-center justify-center gap-3 group w-full sm:w-auto">
                                    Explore Work
                                    <ArrowRight className="rotate-90 group-hover:translate-y-2 transition-transform duration-300" />
                                </Link>
                                <Link href="#contact" className="bg-neon border-4 border-black text-black px-7 lg:px-10 py-4 lg:py-5 text-base lg:text-xl font-bold uppercase neo-shadow-hover flex items-center justify-center transition-[transform,box-shadow] w-full sm:w-auto text-center">
                                    Get In Touch
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="hidden md:block md:col-span-5">
                        <HeroScene />
                    </div>
                </div>
            </div>
        </section>
    );
};
