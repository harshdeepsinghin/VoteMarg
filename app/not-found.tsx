import Link from 'next/link';
import { Home, Search, ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '404 — Page Not Found | VoteMarg',
  description: 'The page you are looking for does not exist.',
};

export default function NotFound() {
  return (
    <div style={{
      minHeight:'100vh', background:'#FAFAF8',
      display:'flex', flexDirection:'column', alignItems:'center',
      justifyContent:'center', padding:'24px', textAlign:'center',
      fontFamily:'Inter, system-ui, sans-serif',
    }}>
      <div style={{maxWidth:480}}>
        {/* Big 404 */}
        <div style={{
          fontSize:'6rem', fontWeight:900, lineHeight:1,
          background:'linear-gradient(135deg, #F97316 0%, #FB923C 50%, #16A34A 100%)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
          backgroundClip:'text', marginBottom:16,
        }}>
          404
        </div>
        <h1 style={{fontSize:'1.5rem', fontWeight:800, marginBottom:10, color:'#111827'}}>
          मतदाता नहीं मिला — Page Not Found
        </h1>
        <p style={{color:'#6B7280', marginBottom:28, lineHeight:1.7}}>
          The page you are looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on the right Marg.
        </p>
        <div style={{display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap'}}>
          <Link href="/" style={{
            display:'inline-flex', alignItems:'center', gap:8,
            padding:'11px 22px', borderRadius:10,
            background:'#F97316', color:'#fff',
            fontWeight:600, fontSize:'0.9rem', textDecoration:'none',
            boxShadow:'0 4px 14px rgba(249,115,22,0.3)',
          }}>
            <Home size={15}/> Go Home
          </Link>
          <Link href="/assistant" style={{
            display:'inline-flex', alignItems:'center', gap:8,
            padding:'10px 22px', borderRadius:10,
            border:'1.5px solid #F97316', color:'#F97316',
            fontWeight:600, fontSize:'0.9rem', textDecoration:'none',
          }}>
            <Search size={15}/> Ask AI
          </Link>
        </div>
        <p style={{marginTop:28, fontSize:'0.75rem', color:'#9CA3AF'}}>
          Election help? Call <strong>1950</strong> · Visit{' '}
          <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer" style={{color:'#F97316'}}>eci.gov.in</a>
        </p>
      </div>
    </div>
  );
}
