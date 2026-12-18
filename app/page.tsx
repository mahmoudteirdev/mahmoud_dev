import React from 'react';
import { getCachedSkills, getCachedProjects, getCachedExperiences, getCachedUser, getCachedSiteSettings } from '@/lib/queries';

// Layout
import Navbar from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';

// Sections
import { Hero } from '@/components/sections/hero';
import { Stack } from '@/components/sections/stack';
import { Projects } from '@/components/sections/projects';
import { Experience } from '@/components/sections/experience';
import { Bio } from '@/components/sections/bio';
import { Contact } from '@/components/sections/contact';

// Remove force-dynamic to allow ISR and Static Rendering
// export const dynamic = 'force-dynamic';

export default async function PortfolioPage() {
  // Fetch cached data in parallel for optimal performance
  const [skills, projects, experiences, adminUser, siteSettings] = await Promise.all([
    getCachedSkills(),
    getCachedProjects(),
    getCachedExperiences(),
    getCachedUser(),
    getCachedSiteSettings()
  ]);

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://mahmoud-teir.vercel.app');

  const sameAs = [siteSettings?.githubUrl, siteSettings?.linkedinUrl]
    .filter((u): u is string => Boolean(u && u !== '#'))
    .map((u) => (/^https?:\/\//i.test(u) ? u : `https://${u}`));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${baseUrl}/#person`,
        name: adminUser?.name || 'Mahmoud Teir',
        jobTitle: 'Software, Data & AI Developer',
        description:
          adminUser?.bio ||
          'Software Development graduate (Islamic University of Gaza, 2023) specializing in Full-Stack Engineering, Data Analytics, and Applied AI.',
        url: baseUrl,
        email: siteSettings?.displayEmail || 'mahmoudteirbusiness@gmail.com',
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'Islamic University of Gaza',
        },
        knowsAbout: skills.slice(0, 20).map((s) => s.name),
        sameAs,
      },
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: 'MAHMOUD.DEV',
        url: baseUrl,
        email: siteSettings?.displayEmail || 'mahmoudteirbusiness@gmail.com',
        contactPoint: {
          '@type': 'ContactPoint',
          email: siteSettings?.displayEmail || 'mahmoudteirbusiness@gmail.com',
          contactType: 'technical inquiries',
        },
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'SA',
        },
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        name: 'MAHMOUD.DEV',
        url: baseUrl,
        publisher: { '@id': `${baseUrl}/#person` },
      },
    ],
  };

  return (
    <main className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar cvUrl={adminUser?.cvUrl} siteSettings={siteSettings} />
      <Hero siteSettings={siteSettings} />
      <Stack skills={skills} />
      <Experience experiences={experiences} />
      <Projects projects={projects} />
      <Bio
        bio={adminUser?.bio}
        image={adminUser?.image}
        aboutSkills={siteSettings?.aboutSkills}
        bioHeadline={siteSettings?.bioHeadline}
        bioEst={siteSettings?.bioEst}
      />
      <Contact contactText={siteSettings?.contactText || undefined} displayEmail={siteSettings?.displayEmail || undefined} />
      <Footer siteSettings={siteSettings} />
    </main>
  );
}
