import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#F97316',
};

export const metadata: Metadata = {
  title: 'VoteMarg — India\'s Smart Election Guide | ECI Voter Assistant',
  description: 'Your personalised Indian election guide. Register to vote, find your booth, learn about EVMs, NOTA, and vote with confidence in Lok Sabha & Vidhan Sabha elections. Powered by ECI data and Google Gemini.',
  keywords: 'India election, voter registration, EPIC card, Voter ID, ECI, Election Commission India, EVM, NOTA, Lok Sabha, Vidhan Sabha, Form 6, electoral roll',
  authors: [{ name: 'VoteMarg' }],
  openGraph: {
    title: 'VoteMarg — India\'s Smart Election Guide',
    description: 'Your step-by-step companion for Indian elections. Register, find your booth, and vote with confidence.',
    type: 'website',
    url: 'https://votemarg-24hhp73pla-ew.a.run.app',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className={inter.className}>
        {/* Skip to content — WCAG 2.1 AA */}
        <a href="#main-content" className="skip-link">Skip to main content</a>
        {children}
      </body>
    </html>
  );
}

