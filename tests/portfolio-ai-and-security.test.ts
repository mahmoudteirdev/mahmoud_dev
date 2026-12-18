import { describe, it, expect, vi, afterEach } from 'vitest';
import {
    answerPortfolioLocally,
    formatPortfolioMarkdown,
    type PortfolioSnapshot,
} from '@/lib/ai/portfolio-context';
import { verifyHumanRequest } from '@/lib/security/botid';

const mockSnapshot: PortfolioSnapshot = {
    ownerName: 'Mahmoud Teir',
    bio: 'Software Development graduate (Islamic University of Gaza, 2023).',
    cvAvailable: true,
    email: 'mahmoudteirbusiness@gmail.com',
    githubUrl: 'https://github.com/mahmoudteirdev',
    linkedinUrl: 'https://www.linkedin.com/in/mahmoudteir',
    heroTitle: 'CRAFTING ROBUST DIGITAL EXPERIENCES',
    heroSubtitle: 'Software, Data Analytics & Applied AI Developer',
    aboutSkills: ['Full-Stack Engineering', 'Applied AI'],
    skills: [
        { name: 'TypeScript', category: 'Frontend' },
        { name: 'Rust', category: 'Backend' },
        { name: 'Three.js', category: 'Frontend' },
    ],
    projects: [
        {
            id: 'proj-1',
            title: 'Jard',
            description: 'Offline-first disk analyzer built with Rust and Kotlin.',
            featured: true,
            tags: ['Rust', 'Kotlin', 'Tauri'],
            liveUrl: null,
            githubUrl: 'https://github.com/mahmoudteirdev/jard',
        },
    ],
    experiences: [
        {
            company: 'Independent Software Delivery',
            role: 'Software, Data & AI Developer',
            startYear: 2023,
            endYear: null,
            current: true,
            description: 'Full-stack systems and AI integrations.',
        },
    ],
};

describe('portfolio-context and botid helper', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('formats clean Markdown output with skills, projects, and agent endpoints', () => {
        const md = formatPortfolioMarkdown(mockSnapshot, 'https://mahmoud-teir.vercel.app');
        expect(md).toContain('# Mahmoud Teir');
        expect(md).toContain('**Frontend:** TypeScript, Three.js');
        expect(md).toContain('### Jard (Featured)');
        expect(md).toContain('https://mahmoud-teir.vercel.app/llms.txt');
    });

    it('answers portfolio questions accurately in English and Arabic via local fallback', () => {
        const cvReply = answerPortfolioLocally('Where can I download CV?', mockSnapshot);
        expect(cvReply).toContain('/api/download-cv');

        const arSkillsReply = answerPortfolioLocally('ما هي مهارات Rust؟', mockSnapshot);
        expect(arSkillsReply).toContain('Rust');
        expect(arSkillsReply).toContain('Backend');
    });

    it('bypasses BotID safely outside Vercel runtime without throwing', async () => {
        const result = await verifyHumanRequest();
        expect(result.allowed).toBe(true);
        expect(result.bypassed).toBe(true);
    });
});
