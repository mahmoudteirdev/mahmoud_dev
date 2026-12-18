import {
  getCachedAllProjects,
  getCachedExperiences,
  getCachedSiteSettings,
  getCachedSkills,
  getCachedUser,
} from '@/lib/queries';

export interface PortfolioSnapshot {
  ownerName: string;
  bio: string;
  cvAvailable: boolean;
  email: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  heroTitle: string;
  heroSubtitle: string;
  aboutSkills: string[];
  skills: Array<{ name: string; category: string }>;
  projects: Array<{
    id: string;
    title: string;
    description: string;
    featured: boolean;
    tags: string[];
    liveUrl: string | null;
    githubUrl: string | null;
  }>;
  experiences: Array<{
    company: string;
    role: string;
    startYear: number;
    endYear: number | null;
    current: boolean;
    description: string | null;
  }>;
}

export async function getPortfolioSnapshot(): Promise<PortfolioSnapshot> {
  const [user, settings, skills, projects, experiences] = await Promise.all([
    getCachedUser(),
    getCachedSiteSettings(),
    getCachedSkills(),
    getCachedAllProjects(),
    getCachedExperiences(),
  ]);

  const cleanUrl = (raw?: string | null) => {
    if (!raw || raw.trim() === '' || raw.trim() === '#') return null;
    return /^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`;
  };

  return {
    ownerName: user?.name || 'Mahmoud Teir',
    bio:
      user?.bio ||
      'Software Development graduate (Islamic University of Gaza, 2023) specializing in Full-Stack Engineering, Data Analytics, and Applied AI.',
    cvAvailable: Boolean(user?.cvUrl),
    email: settings?.displayEmail || 'mahmoudteirbusiness@gmail.com',
    githubUrl: cleanUrl(settings?.githubUrl) || 'https://github.com/mahmoudteirdev',
    linkedinUrl: cleanUrl(settings?.linkedinUrl),
    heroTitle: (settings?.heroTitle || 'CRAFTING ROBUST DIGITAL EXPERIENCES')
      .replace(/\*/g, '')
      .replace(/\n+/g, ' '),
    heroSubtitle:
      settings?.heroSubtitle ||
      'Software Developer specializing in Full-Stack Engineering, Data Analytics, and Applied AI.',
    aboutSkills: settings?.aboutSkills || [],
    skills: skills.map((s) => ({ name: s.name, category: s.category })),
    projects: projects.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      featured: p.featured,
      tags: p.tags,
      liveUrl: p.liveUrl,
      githubUrl: p.githubUrl,
    })),
    experiences: experiences.map((e) => ({
      company: e.company,
      role: e.role,
      startYear: new Date(e.startDate).getFullYear(),
      endYear: e.endDate ? new Date(e.endDate).getFullYear() : null,
      current: e.current,
      description: e.description,
    })),
  };
}

export function formatPortfolioMarkdown(
  snapshot: PortfolioSnapshot,
  baseUrl: string
): string {
  const groupedSkills = snapshot.skills.reduce<Record<string, string[]>>((acc, s) => {
    const key = s.category || 'Other';
    acc[key] = acc[key] || [];
    acc[key].push(s.name);
    return acc;
  }, {});

  const skillsSection = Object.entries(groupedSkills)
    .map(([cat, list]) => `- **${cat}:** ${list.join(', ')}`)
    .join('\n');

  const projectsSection =
    snapshot.projects.length > 0
      ? snapshot.projects
          .map((p) => {
            const links = [
              p.liveUrl ? `[Live](${p.liveUrl})` : null,
              p.githubUrl ? `[GitHub](${p.githubUrl})` : null,
              `[Details](${baseUrl}/project/${p.id})`,
            ]
              .filter(Boolean)
              .join(' | ');
            return `### ${p.title}${p.featured ? ' (Featured)' : ''}\n- **Tags:** ${p.tags.join(', ')}\n- **Summary:** ${p.description}\n- **Links:** ${links}`;
          })
          .join('\n\n')
      : '- Portfolio projects are available at `/projects`.';

  const expSection =
    snapshot.experiences.length > 0
      ? snapshot.experiences
          .map(
            (e) =>
              `- **${e.role}** at **${e.company}** (${e.startYear} - ${e.current ? 'Present' : (e.endYear ?? '')})${e.description ? `: ${e.description}` : ''}`
          )
          .join('\n')
      : '- Experience entries available on the main timeline.';

  return `# ${snapshot.ownerName} — Software, Data & AI Developer

> ${snapshot.heroSubtitle}

## Overview
${snapshot.bio}

## Contact & Profiles
- **Website:** ${baseUrl}
- **Email:** ${snapshot.email}
${snapshot.githubUrl ? `- **GitHub:** ${snapshot.githubUrl}\n` : ''}${snapshot.linkedinUrl ? `- **LinkedIn:** ${snapshot.linkedinUrl}\n` : ''}${snapshot.cvAvailable ? `- **CV Download:** ${baseUrl}/api/download-cv\n` : ''}
## Tech Stack (${snapshot.skills.length} Skills)
${skillsSection}

## Experience
${expSection}

## Projects (${snapshot.projects.length})
${projectsSection}

## Agent Resources
- [llms.txt](${baseUrl}/llms.txt)
- [Full Projects Archive](${baseUrl}/projects)
- [XML Sitemap](${baseUrl}/sitemap.xml)
`;
}

export function buildPortfolioSystemPrompt(snapshot: PortfolioSnapshot): string {
  const skillsByCat = snapshot.skills.reduce<Record<string, string[]>>((acc, s) => {
    acc[s.category] = acc[s.category] || [];
    acc[s.category].push(s.name);
    return acc;
  }, {});

  return [
    `You are MAHMOUD_AI, the official Neo-Brutalist portfolio assistant for ${snapshot.ownerName}.`,
    `Be concise, accurate, factual, and helpful for recruiters, engineering managers, and technical collaborators.`,
    `Reply in the same language as the user (English or Arabic).`,
    `Never invent projects, companies, metrics, or skills that are not in the verified profile or tool outputs.`,
    `Always use the available tools (searchProjects, getSkillsByCategory, getProfileAndExperience) when answering specific questions about projects, skills, experience, CV download, or contact details.`,
    ``,
    `Quick Verified Snapshot:`,
    `- Name: ${snapshot.ownerName}`,
    `- Focus: ${snapshot.heroSubtitle}`,
    `- Email: ${snapshot.email}`,
    `- GitHub: ${snapshot.githubUrl ?? 'N/A'}`,
    `- LinkedIn: ${snapshot.linkedinUrl ?? 'N/A'}`,
    `- CV Endpoint: ${snapshot.cvAvailable ? '/api/download-cv' : 'Currently unavailable'}`,
    `- Skill Categories: ${Object.entries(skillsByCat)
      .map(([c, items]) => `${c} (${items.length})`)
      .join(', ')}`,
    `- Total Projects in DB: ${snapshot.projects.length}`,
  ].join('\n');
}

export function answerPortfolioLocally(
  userQuery: string,
  snapshot: PortfolioSnapshot
): string {
  const q = userQuery.toLowerCase();
  const isArabic = /[\u0600-\u06FF]/.test(userQuery);

  if (/(cv|resume|download|سيرة|سي في)/i.test(q)) {
    if (isArabic) {
      return snapshot.cvAvailable
        ? `يمكنك تحميل السيرة الذاتية لمحمود الطير مباشرة عبر الرابط: \`/api/download-cv\`، أو التواصل عبر البريد \`${snapshot.email}\`.`
        : `السيرة الذاتية غير مرفوعة حالياً؛ يمكنك التواصل مباشرة مع محمود عبر \`${snapshot.email}\`.`;
    }
    return snapshot.cvAvailable
      ? `You can download Mahmoud Teir's latest CV directly at \`/api/download-cv\`, or reach out via email at \`${snapshot.email}\`.`
      : `A CV file is not uploaded at the moment. You can contact Mahmoud directly at \`${snapshot.email}\`.`;
  }

  if (/(contact|email|hire|reach|linkedin|github|تواصل|ايميل|بريد|وظيف)/i.test(q)) {
    const links = [
      `- Email: \`${snapshot.email}\``,
      snapshot.githubUrl ? `- GitHub: ${snapshot.githubUrl}` : null,
      snapshot.linkedinUrl ? `- LinkedIn: ${snapshot.linkedinUrl}` : null,
      `- Contact Form: \`/#contact\``,
    ]
      .filter(Boolean)
      .join('\n');
    return isArabic
      ? `يمكنك التواصل مع محمود الطير من خلال:\n${links}`
      : `Here is how you can connect with ${snapshot.ownerName}:\n${links}`;
  }

  if (/(skill|stack|tech|rust|kotlin|react|next|three|python|ai|data|مهار|تقني)/i.test(q)) {
    const matching = snapshot.skills.filter(
      (s) =>
        q.includes(s.name.toLowerCase()) ||
        q.includes(s.category.toLowerCase())
    );
    const byCat = snapshot.skills.reduce<Record<string, string[]>>((acc, s) => {
      acc[s.category] = acc[s.category] || [];
      acc[s.category].push(s.name);
      return acc;
    }, {});
    const summary = Object.entries(byCat)
      .map(([cat, list]) => `- **${cat}:** ${list.join(', ')}`)
      .join('\n');

    if (matching.length > 0) {
      const matchedLine = matching.map((m) => `\`${m.name}\` (${m.category})`).join(', ');
      return isArabic
        ? `نعم، تشمل المهارات المطابقة في قاعدة البيانات: ${matchedLine}.\n\n**ملخص التقنيات (${snapshot.skills.length} مهارة):**\n${summary}`
        : `Matching skills in Mahmoud's verified stack: ${matchedLine}.\n\n**Full Stack Summary (${snapshot.skills.length} skills):**\n${summary}`;
    }

    return isArabic
      ? `يضم ملف التقنيات حالياً **${snapshot.skills.length} مهارة** مصنفة كالتالي:\n${summary}`
      : `${snapshot.ownerName}'s verified stack covers **${snapshot.skills.length} skills**:\n${summary}`;
  }

  if (/(project|work|build|app|portfolio|مشاريع|مشروع|اعمال)/i.test(q)) {
    const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
    const filtered = snapshot.projects.filter((p) => {
      const hay = `${p.title} ${p.description} ${p.tags.join(' ')}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    });
    const list = (filtered.length > 0 ? filtered : snapshot.projects).slice(0, 5);
    if (list.length === 0) {
      return isArabic
        ? 'لا توجد مشاريع منشورة في قاعدة البيانات حالياً؛ يمكنك زيارة صفحة `/projects`.'
        : 'No published projects were found right now; check `/projects` for updates.';
    }
    const formatted = list
      .map(
        (p) =>
          `- **${p.title}** (${p.tags.join(', ')}): ${p.description.slice(0, 140)}${p.description.length > 140 ? '...' : ''}`
      )
      .join('\n');
    return isArabic
      ? `أبرز المشاريع المسجلة في البورتفوليو:\n${formatted}\n\nلعرض الأرشيف الكامل: \`/projects\`.`
      : `Here are matching projects from the portfolio:\n${formatted}\n\nExplore the full archive at \`/projects\`.`;
  }

  if (/(experience|education|university|gaza|iug|خبرة|جامعة|دراسة)/i.test(q)) {
    const expLines = snapshot.experiences
      .map(
        (e) =>
          `- **${e.role}** — ${e.company} (${e.startYear}–${e.current ? 'Present' : (e.endYear ?? '')})`
      )
      .join('\n');
    return isArabic
      ? `**النبذة:** ${snapshot.bio}\n\n**الخبرات:**\n${expLines}`
      : `**Background:** ${snapshot.bio}\n\n**Experience:**\n${expLines}`;
  }

  // Default executive overview
  const topSkills = snapshot.skills.slice(0, 10).map((s) => s.name).join(', ');
  return isArabic
    ? `**${snapshot.ownerName}** — خريج تطوير برمجيات (الجامعة الإسلامية بغزة، 2023) متخصص في تطوير الأنظمة المتكاملة وتحليل البيانات والذكاء الاصطناعي التطبيقي.\n\n- **أبرز التقنيات (${snapshot.skills.length} إجمالاً):** ${topSkills}\n- **المشاريع المسجلة:** ${snapshot.projects.length} مشروع (تصفح \`/projects\`)\n- **السيرة الذاتية والتواصل:** \`/api/download-cv\` | \`${snapshot.email}\``
    : `**${snapshot.ownerName}** is a Software Development graduate (Islamic University of Gaza, 2023) focused on Full-Stack Engineering, Data Analytics, and Applied AI.\n\n- **Verified Stack (${snapshot.skills.length} skills):** ${topSkills}\n- **Projects:** ${snapshot.projects.length} documented builds (\`/projects\`)\n- **Contact & CV:** \`${snapshot.email}\` | \`/api/download-cv\``;
}
