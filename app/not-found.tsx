import Link from 'next/link';
import Navbar from '@/components/ui/Navbar';

export default function NotFound() {
  return (
    <div className="page" style={{ paddingTop: 80, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="container" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <h1 style={{ fontSize: '4rem', margin: 0, color: 'var(--saffron)' }}>404</h1>
        <h2 style={{ fontSize: '1.5rem', marginTop: 16 }}>Page Not Found</h2>
        <p style={{ color: '#6B7280', maxWidth: 400, margin: '16px auto' }}>
          We couldn't find the page you were looking for. It might have been moved or doesn't exist.
        </p>
        <Link href="/" className="btn btn-primary" style={{ marginTop: 24 }}>
          Return Home
        </Link>
      </main>
    </div>
  );
}
