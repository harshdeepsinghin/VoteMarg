'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Log error to console (in production, send to monitoring service)
    console.error('[VoteMarg Error]', error.message, error.digest);
  }, [error]);

  return (
    <div style={{
      minHeight:'100vh', background:'#FAFAF8',
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
      padding:'24px', textAlign:'center',
    }}>
      <div style={{maxWidth:480}}>
        <div style={{
          width:64, height:64, borderRadius:'var(--r-xl)',
          background:'#FEF2F2', display:'flex', alignItems:'center',
          justifyContent:'center', margin:'0 auto 20px',
        }}>
          <AlertTriangle size={28} style={{color:'#EF4444'}}/>
        </div>
        <h1 style={{fontSize:'1.5rem', fontWeight:800, marginBottom:8, color:'#111827'}}>
          Something went wrong
        </h1>
        <p style={{color:'#6B7280', marginBottom:24, lineHeight:1.7}}>
          We hit an unexpected error. Your data is safe — please try again or go back home.
        </p>
        <div style={{display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap'}}>
          <button
            onClick={reset}
            style={{
              display:'inline-flex', alignItems:'center', gap:8,
              padding:'10px 20px', borderRadius:'var(--r-md)',
              background:'#F97316', color:'#fff', border:'none',
              fontWeight:600, cursor:'pointer', fontSize:'0.9rem',
              fontFamily:'inherit',
            }}
          >
            <RefreshCw size={15}/> Try Again
          </button>
          <Link href="/" style={{
            display:'inline-flex', alignItems:'center', gap:8,
            padding:'10px 20px', borderRadius:'var(--r-md)',
            border:'1px solid #E5E7EB', color:'#374151',
            fontWeight:600, fontSize:'0.9rem', textDecoration:'none',
          }}>
            Go Home
          </Link>
        </div>
        <p style={{marginTop:24, fontSize:'0.75rem', color:'#9CA3AF'}}>
          Need help? Call ECI helpline <strong>1950</strong> or visit{' '}
          <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer" style={{color:'#F97316'}}>eci.gov.in</a>
        </p>
      </div>
    </div>
  );
}
