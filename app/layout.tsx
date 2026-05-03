import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'VoteMarg — Your Personal Election Guide',
  description: 'A smart civic assistant that helps you navigate every step of the voting process — personalized to your location, registration status, and experience level.',
  keywords: ['voting', 'election', 'civic guide', 'voter registration', 'how to vote'],
  authors: [{ name: 'VoteMarg' }],
  openGraph: {
    title: 'VoteMarg — Your Personal Election Guide',
    description: 'Navigate your voting journey with AI-powered, personalized guidance.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-vm-bg text-vm-text antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
