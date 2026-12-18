import type { Metadata } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { CommandPalette } from '@/components/ui/command-palette';
import { PortfolioAssistant } from '@/components/ui/portfolio-assistant';

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.BETTER_AUTH_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  alternates: {
    canonical: '/',
  },
  title: 'Mahmoud Teir | Software, Data & AI Developer',
  description:
    'Software Development graduate (Islamic University of Gaza, 2023) specializing in Full-Stack Engineering, Data Analytics, and Applied AI.',
  authors: [{ name: 'Mahmoud Teir', url: appUrl }],
  creator: 'Mahmoud Teir',
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: appUrl,
    siteName: 'MAHMOUD.DEV',
    title: 'Mahmoud Teir | Software, Data & AI Developer',
    description:
      'Software Development graduate (Islamic University of Gaza, 2023) specializing in Full-Stack Engineering, Data Analytics, and Applied AI.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mahmoud Teir | Software, Data & AI Developer',
    description:
      'Software Development graduate (Islamic University of Gaza, 2023) specializing in Full-Stack Engineering, Data Analytics, and Applied AI.',
  },
};

export default function RootLayout({
  children,
  modal
}: {
  children: React.ReactNode
  modal: React.ReactNode
}) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning className="font-mono text-black">
        {children}
        {modal}
        <CommandPalette />
        <PortfolioAssistant />
      </body>
    </html>
  );
}
