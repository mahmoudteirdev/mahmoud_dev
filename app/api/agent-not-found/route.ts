import { NextResponse } from 'next/server';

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
  const url = new URL(req.url);
  const baseUrl = resolveBaseUrl(req);
  const missingPath = url.searchParams.get('path') || '/';

  const markdown404 = `# 404 — Resource Not Found

The requested route \`${missingPath}\` does not exist on this portfolio.

## Valid Resources
- [Portfolio Home](${baseUrl}/)
- [Projects Archive](${baseUrl}/projects)
- [Agent Guide (llms.txt)](${baseUrl}/llms.txt)
- [Sitemap](${baseUrl}/sitemap.xml)
`;

  return new NextResponse(markdown404, {
    status: 404,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
    },
  });
}
