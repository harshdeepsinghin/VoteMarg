import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'VoteMarg — India\'s Smart Election Guide | ECI Voter Assistant',
  description: 'Your personalised Indian election guide. Register to vote, find your booth, learn about EVMs, NOTA, and vote with confidence in Lok Sabha & Vidhan Sabha elections. Powered by ECI data and Google Gemini.',
  keywords: 'India election, voter registration, EPIC card, Voter ID, ECI, Election Commission India, EVM, NOTA, Lok Sabha, Vidhan Sabha',
  authors: [{ name: 'VoteMarg' }],
  openGraph: {
    title: 'VoteMarg — India\'s Smart Election Guide',
    description: 'Your step-by-step companion for Indian elections. Register, find your booth, and vote with confidence.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}
