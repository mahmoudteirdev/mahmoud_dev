'use client'

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { SectionHeader } from '@/components/ui/section-header';
import { Code2, Database, Wrench, Palette, Cloud, Terminal, LayoutGrid, Box, BrainCircuit, BarChart3 } from 'lucide-react';

const Stack3DScene = dynamic(
    () => import('@/components/three/stack-3d-scene').then((m) => m.Stack3DScene),
    {
        ssr: false,
        loading: () => (
            <div className="h-[500px] md:h-[570px] border-4 border-black bg-white neo-shadow flex items-center justify-center font-extrabold uppercase text-sm">
                {'// INITIALIZING_3D_MATRIX...'}
            </div>
        ),
    }
);

export const Stack = ({ skills }: { skills: any[] }) => {
    const [viewMode, setViewMode] = useState<'grid' | '3d'>('3d');

    // Map categories to icons
    const getIconForCategory = (category: string) => {
        switch (category.toLowerCase()) {
            case 'frontend': return Code2;
            case 'backend': return Database;
            case 'data': return BarChart3;
            case 'ai': return BrainCircuit;
            case 'tools': return Wrench;
            case 'design': return Palette;
            case 'devops': return Cloud;
            default: return Terminal;
        }
    };

    return (
        <section id="stack" className="py-32 border-b-4 border-black bg-white">
            <div className="max-w-7xl mx-auto px-6">
                <div className="mb-16 md:mb-20 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <SectionHeader title="The_Stack" className="!mb-0" />

                    <div
                        role="group"
                        aria-label="Stack view mode"
                        className="inline-flex border-4 border-black bg-white neo-shadow-sm self-start sm:self-auto"
                    >
                        <button
                            type="button"
                            onClick={() => setViewMode('3d')}
                            aria-pressed={viewMode === '3d'}
                            className={`flex items-center gap-2 px-4 py-3 text-xs md:text-sm font-extrabold uppercase transition-colors ${
                                viewMode === '3d'
                                    ? 'bg-black text-neon'
                                    : 'bg-white text-black hover:bg-neon'
                            }`}
                        >
                            <Box size={16} strokeWidth={2.5} />
                            3D_MATRIX
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            aria-pressed={viewMode === 'grid'}
                            className={`flex items-center gap-2 px-4 py-3 text-xs md:text-sm font-extrabold uppercase border-l-4 border-black transition-colors ${
                                viewMode === 'grid'
                                    ? 'bg-black text-neon'
                                    : 'bg-white text-black hover:bg-neon'
                            }`}
                        >
                            <LayoutGrid size={16} strokeWidth={2.5} />
                            GRID_VIEW
                        </button>
                    </div>
                </div>

                {viewMode === '3d' ? (
                    <Stack3DScene skills={skills} />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border-4 border-black divide-x-0 md:divide-x-0 lg:divide-x-0">
                        {skills.map((skill) => {
                            const Icon = getIconForCategory(skill.category);
                            return (
                                <div
                                    key={skill.id}
                                    className="p-6 md:p-12 border-black border-b-4 md:border-r-4 last:border-r-0 lg:odd:border-r-4 lg:even:border-r-4 lg:[&:nth-child(4n)]:border-r-0 group hover:bg-neon transition-colors duration-300"
                                >
                                    <div className="mb-6 group-hover:scale-110 transition-transform duration-300">
                                        <Icon size={48} strokeWidth={2.5} />
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-extrabold uppercase mb-4 leading-none tracking-tighter">{skill.name}</h3>
                                    <p className="font-bold uppercase text-xs md:text-sm leading-tight opacity-70">
                                        {"//"} {skill.category} Development &amp; Optimization
                                    </p>
                                </div>
                            );
                        })}
                        {skills.length === 0 && (
                            <div className="p-12 bg-white col-span-full text-center font-bold uppercase text-lg border-b-4 border-black">
                                {"// NO_DATA_FOUND_IN_STACK"}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
};
