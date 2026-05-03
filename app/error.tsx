'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('VoteMarg Global Error:', error);
  }, [error]);

  return (
    <div className="page" style={{ paddingTop: 80, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="container" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', margin: 0, color: 'var(--saffron)' }}>Oops!</h1>
        <h2 style={{ fontSize: '1.5rem', marginTop: 16 }}>Something went wrong</h2>
        <p style={{ color: '#6B7280', maxWidth: 400, margin: '16px auto' }}>
          We hit an unexpected snag while loading this page. Our systems have logged the error.
        </p>
        <div style={{ display: 'flex', gap: 16, marginTop: 24 }}>
          <button onClick={() => reset()} className="btn btn-primary">
            Try again
          </button>
          <Link href="/" className="btn btn-outline">
            Go Home
          </Link>
        </div>
      </main>
    </div>
  );
}
