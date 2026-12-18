'use client'

import React from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { SectionHeader } from '@/components/ui/section-header';

export const Projects = ({ projects }: { projects: any[] }) => {
    return (
        <section id="work" className="py-32 bg-white">
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex flex-col md:flex-row items-start justify-between mb-24 gap-8">
                    <SectionHeader title="Selected_Projects" className="mb-0" />
                    <p className="text-lg md:text-xl font-bold max-w-md border-l-4 border-black pl-4 leading-snug">
                        Production software systems, data-driven platforms, and applied AI solutions.
                    </p>
                </div>

                <div className="space-y-32">
                    {projects.map((project, i) => (
                        <motion.div
                            key={project.id}
                            initial={{ opacity: 0, y: 36 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            viewport={{ once: true, amount: 0.15 }}
                            className="group grid grid-cols-1 lg:grid-cols-12 gap-0 border-4 border-black neo-shadow-hover transition-[transform,box-shadow] overflow-hidden bg-white"
                        >
                            <div className={`lg:col-span-7 border-black border-b-4 lg:border-b-0 ${i % 2 === 0 ? 'lg:border-r-4' : 'lg:border-l-4 lg:order-2'} bg-black relative min-h-[400px]`}>
                                {project.image && (
                                    <Link href={`/project/${project.id}`} className="block w-full h-full relative cursor-pointer overflow-hidden z-10 group/img">
                                        <Image
                                            src={project.image}
                                            alt={project.title}
                                            fill
                                            sizes="(max-width: 1024px) 100vw, 60vw"
                                            className="w-full h-full object-cover grayscale group-hover/img:grayscale-0 transition-[filter,transform] duration-500 scale-105 group-hover/img:scale-100"
                                            referrerPolicy="no-referrer"
                                        />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity">
                                            <span className="bg-[#adff2f] text-black font-black uppercase px-6 py-3 border-4 border-black text-sm brutal-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-[transform,box-shadow]">
                                                View_Details
                                            </span>
                                        </div>
                                    </Link>
                                )}
                            </div>

                            <div className={`lg:col-span-5 p-6 md:p-12 flex flex-col justify-center bg-white group-hover:bg-neon transition-colors ${i % 2 !== 0 ? 'lg:order-1' : ''}`}>
                                <div className="flex flex-wrap gap-2 mb-6">
                                    {project.tags.map((tag: string) => (
                                        <span key={tag} className="bg-black text-white px-3 py-1 font-bold text-xs uppercase">
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                <h3 className="text-3xl md:text-4xl font-extrabold uppercase mb-6 leading-none tracking-tighter">
                                    <Link href={`/project/${project.id}`} className="hover:underline">
                                        {project.title}
                                    </Link>
                                </h3>

                                <p className="text-base md:text-lg font-semibold mb-8 leading-relaxed opacity-85">
                                    {project.description}
                                </p>

                                <div className="flex flex-wrap gap-4">
                                    <Link
                                        href={`/project/${project.id}`}
                                        className="w-fit border-4 border-black px-6 py-3 bg-black text-neon font-extrabold uppercase neo-shadow-sm hover:translate-y-1 hover:shadow-none transition-[transform,box-shadow]"
                                    >
                                        Details
                                    </Link>
                                    {project.liveUrl && (
                                        <a
                                            href={project.liveUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-fit border-4 border-black px-6 py-3 bg-white font-extrabold uppercase neo-shadow-sm hover:translate-y-1 hover:shadow-none transition-[transform,box-shadow]"
                                        >
                                            View Project
                                        </a>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {projects.length === 0 && (
                        <div className="border-4 border-black border-dashed p-20 text-center bg-white neo-shadow">
                            <p className="text-2xl font-bold uppercase opacity-50 italic">{"// NO_FEATURED_PROJECTS_INITIATED"}</p>
                        </div>
                    )}
                </div>

                <div className="mt-20 flex justify-center">
                    <Link
                        href="/projects"
                        className="bg-black text-neon border-4 border-black px-10 py-4 text-lg font-extrabold uppercase neo-shadow hover:bg-neon hover:text-black transition-all"
                    >
                        View_All_Projects
                    </Link>
                </div>
            </div>
        </section>
    );
};
