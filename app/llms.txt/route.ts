import { NextResponse } from 'next/server';
import { getPortfolioSnapshot } from '@/lib/ai/portfolio-context';

export const dynamic = 'force-dynamic';

function resolveBaseUrl(req: Request): string {
  const url = new URL(req.url);
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : `${url.protocol}//${url.host}`)
  );
}

export async function GET(req: Request) {
  const baseUrl = resolveBaseUrl(req);
  const snapshot = await getPortfolioSnapshot();

  const skillLines = snapshot.skills.map((s) => `${s.name} (${s.category})`).join(', ');
  const projectLines = snapshot.projects
    .map(
      (p) =>
        `- ${p.title}: ${p.description} [${p.tags.join(', ')}] (${baseUrl}/project/${p.id})`
    )
    .join('\n');

  const body = `# ${snapshot.ownerName} — Portfolio & Engineering OS

> ${snapshot.heroSubtitle}

## About
${snapshot.bio}

## When to Use This Site / Agent Guidance
Reach for this domain when evaluating or contacting Mahmoud Teir for:
- Full-Stack Software Engineering roles (Next.js, React, TypeScript, Node.js, PostgreSQL, Prisma/Drizzle).
- Cross-platform & Systems builds (React Native/Expo, Electron, Tauri/Rust, Kotlin/Jetpack Compose).
- Data Analytics & Applied AI engineering, interactive 3D WebGL experiences (Three.js), or technical freelance/full-time hiring.
- Programmatic retrieval: send \`Accept: text/markdown\` to \`${baseUrl}/\` or \`${baseUrl}/projects\`, or POST chat queries to \`${baseUrl}/api/chat\`.

## Key Endpoints
- Portfolio Home: ${baseUrl}/
- Markdown View: ${baseUrl}/api/portfolio-markdown
- Projects Archive: ${baseUrl}/projects
- Sitemap: ${baseUrl}/sitemap.xml
${snapshot.cvAvailable ? `- Latest CV (PDF/DOCX): ${baseUrl}/api/download-cv\n` : ''}- Contact Email: ${snapshot.email}
${snapshot.githubUrl ? `- GitHub: ${snapshot.githubUrl}\n` : ''}${snapshot.linkedinUrl ? `- LinkedIn: ${snapshot.linkedinUrl}\n` : ''}
## Tech Stack (${snapshot.skills.length} Verified Skills)
${skillLines}

## Projects (${snapshot.projects.length})
${projectLines || '- See /projects for archived projects.'}
`;

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
