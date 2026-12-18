import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { ArrowLeft, ExternalLink, Github, Star } from 'lucide-react'
import Navbar from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { SectionHeader } from '@/components/ui/section-header'
import { getCachedAllProjects, getCachedSiteSettings, getCachedUser } from '@/lib/queries'

export const metadata: Metadata = {
    title: 'All Projects | MAHMOUD TEIR',
    description: 'Complete archive of software engineering projects, web applications, and experiments built by Mahmoud Teir.',
}

export default async function ProjectsArchivePage() {
    const [projects, adminUser, siteSettings] = await Promise.all([
        getCachedAllProjects(),
        getCachedUser(),
        getCachedSiteSettings(),
    ])

    return (
        <main className="min-h-screen flex flex-col">
            <Navbar cvUrl={adminUser?.cvUrl} siteSettings={siteSettings} />

            <section className="flex-1 py-16 md:py-24 bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 mb-10 bg-black text-neon px-4 py-2 font-black uppercase text-xs md:text-sm border-2 border-black neo-shadow-sm hover:translate-y-0.5 hover:shadow-none transition-all"
                    >
                        <ArrowLeft size={16} className="stroke-[3]" />
                        Return_Home
                    </Link>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
                        <SectionHeader title="All_Projects" as="h1" className="mb-0" />
                        <p className="font-bold uppercase text-sm md:text-base border-l-4 border-black pl-4 max-w-md">
                            {projects.length} archived systems &amp; builds across full-stack engineering.
                        </p>
                    </div>

                    {projects.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {projects.map((project) => (
                                <article
                                    key={project.id}
                                    className="bg-white border-4 border-black neo-shadow-hover flex flex-col justify-between overflow-hidden group"
                                >
                                    <div>
                                        <Link
                                            href={`/project/${project.id}`}
                                            className="block relative aspect-video bg-black border-b-4 border-black overflow-hidden"
                                        >
                                            {project.image ? (
                                                <Image
                                                    src={project.image}
                                                    alt={project.title}
                                                    fill
                                                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                    className="object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                                                    referrerPolicy="no-referrer"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-neon font-black uppercase text-xs">
                                                    NO_PREVIEW_SIGNAL
                                                </div>
                                            )}
                                            {project.featured && (
                                                <span className="absolute top-3 left-3 bg-neon text-black border-2 border-black px-2 py-1 text-[10px] font-black uppercase flex items-center gap-1">
                                                    <Star size={10} /> Featured
                                                </span>
                                            )}
                                        </Link>

                                        <div className="p-6">
                                            <div className="flex flex-wrap gap-2 mb-4">
                                                {project.tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="bg-black text-white px-2.5 py-0.5 text-[10px] font-bold uppercase"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                            <Link href={`/project/${project.id}`}>
                                                <h2 className="text-2xl font-extrabold uppercase tracking-tighter mb-3 group-hover:underline">
                                                    {project.title}
                                                </h2>
                                            </Link>
                                            <p className="text-sm font-bold uppercase opacity-75 line-clamp-3">
                                                {project.description}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="p-6 pt-0 flex items-center gap-3 flex-wrap">
                                        <Link
                                            href={`/project/${project.id}`}
                                            className="bg-neon border-2 border-black px-4 py-2 text-xs font-black uppercase hover:bg-black hover:text-neon transition-colors"
                                        >
                                            View_Details
                                        </Link>
                                        {project.liveUrl && (
                                            <a
                                                href={project.liveUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={`${project.title} Live Demo`}
                                                className="border-2 border-black p-2 hover:bg-black hover:text-white transition-colors"
                                            >
                                                <ExternalLink size={16} />
                                            </a>
                                        )}
                                        {project.githubUrl && (
                                            <a
                                                href={project.githubUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={`${project.title} Source Code`}
                                                className="border-2 border-black p-2 hover:bg-black hover:text-white transition-colors"
                                            >
                                                <Github size={16} />
                                            </a>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="border-4 border-black border-dashed p-16 text-center bg-white neo-shadow">
                            <p className="text-xl font-bold uppercase opacity-50 italic">
                                {"// NO_PROJECTS_RECORDED"}
                            </p>
                        </div>
                    )}
                </div>
            </section>

            <Footer siteSettings={siteSettings} />
        </main>
    )
}
