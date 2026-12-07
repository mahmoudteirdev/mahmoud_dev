import type { Metadata } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { CommandPalette } from '@/components/ui/command-palette';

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
  title: 'MAHMOUD TEIR | Full-Stack Engineer',
  description:
    'Software Developer specializing in building high-performance web applications with modern technologies. I turn complex problems into raw, efficient code.',
  authors: [{ name: 'Mahmoud Teir' }],
  creator: 'Mahmoud Teir',
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: appUrl,
    siteName: 'MAHMOUD.DEV',
    title: 'MAHMOUD TEIR | Full-Stack Engineer',
    description:
      'Software Developer specializing in building high-performance web applications with modern technologies.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MAHMOUD TEIR | Full-Stack Engineer',
    description:
      'Software Developer specializing in building high-performance web applications with modern technologies.',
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
      </body>
    </html>
  );
}
