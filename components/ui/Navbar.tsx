'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, Eye, Accessibility, ChevronRight } from 'lucide-react';

const NAV = [
  { href: '/',           label: 'Home' },
  { href: '/onboarding', label: 'My Journey' },
  { href: '/dashboard',  label: 'Dashboard' },
  { href: '/timeline',   label: 'Timeline' },
  { href: '/learn',      label: 'Learn' },
  { href: '/assistant',  label: 'AI Help' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen]         = useState(false);
  const [simplified, setSimple] = useState(false);
  const [hiContrast, setHiCon]  = useState(false);

  const toggleSimple = () => {
    const next = !simplified; setSimple(next);
    document.body.classList.toggle('simplified', next);
  };
  const toggleHiCon = () => {
    const next = !hiContrast; setHiCon(next);
    document.body.classList.toggle('high-contrast', next);
  };

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div className="tricolour" aria-hidden="true"/>
      <div className="container" style={{display:'flex',alignItems:'center',justifyContent:'space-between',height:52}}>
        {/* Logo */}
        <Link href="/" style={{display:'flex',alignItems:'center',gap:8,textDecoration:'none'}} aria-label="VoteMarg home">
          <span style={{fontSize:20}} aria-hidden="true">🇮🇳</span>
          <span style={{fontSize:'1.1rem',fontWeight:900,color:'#111827'}}>
            Vote<span style={{color:'var(--saffron)'}}>Marg</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex" style={{display:'flex',alignItems:'center',gap:2,listStyle:'none'}} role="list">
          {NAV.map(link => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href} href={link.href} role="listitem"
                id={`nav-${link.label.toLowerCase().replace(/\s/g,'-')}`}
                style={{
                  padding:'6px 12px', borderRadius:'var(--r-md)',
                  fontSize:'0.85rem', fontWeight:500, textDecoration:'none',
                  color: active ? 'var(--saffron)' : '#6B7280',
                  background: active ? 'var(--saffron-soft)' : 'transparent',
                  transition:'all 0.15s ease',
                }}
                aria-current={active ? 'page' : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right controls */}
        <div style={{display:'flex',alignItems:'center',gap:6}}>
          {/* Accessibility toggles */}
          {[
            { on: simplified, toggle: toggleSimple, icon: <Eye size={15}/>, label: 'Simplified mode', id:'btn-simplified' },
            { on: hiContrast, toggle: toggleHiCon,  icon: <Accessibility size={15}/>, label: 'High contrast', id:'btn-contrast' },
          ].map(ctrl => (
            <button key={ctrl.id} id={ctrl.id} onClick={ctrl.toggle}
              aria-pressed={ctrl.on} aria-label={ctrl.label}
              style={{
                padding:7, borderRadius:'var(--r-md)', border:'none', cursor:'pointer',
                background: ctrl.on ? 'var(--saffron-soft)' : 'transparent',
                color: ctrl.on ? 'var(--saffron)' : '#9CA3AF',
                transition:'all 0.15s ease',
              }}
            >{ctrl.icon}</button>
          ))}

          <Link href="/onboarding" className="btn btn-primary btn-sm" id="nav-start" style={{marginLeft:4}}>
            Start <ChevronRight size={12}/>
          </Link>

          {/* Mobile hamburger */}
          <button onClick={() => setOpen(!open)}
            style={{
              display:'none',padding:6,borderRadius:'var(--r-md)',
              border:'1px solid var(--border)',background:'#fff',
              cursor:'pointer',color:'#374151',
              /* shown via media query in mobile */
            }}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            id="btn-mobile-menu"
            className="mobile-menu-btn"
          >
            {open ? <X size={18}/> : <Menu size={18}/>}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div style={{
          borderTop:'1px solid var(--border)',background:'#fff',
          padding:'12px 24px 16px',
        }} id="mobile-menu" role="menu">
          {NAV.map(link => (
            <Link key={link.href} href={link.href}
              onClick={()=>setOpen(false)} role="menuitem"
              style={{
                display:'block',padding:'10px 12px',
                borderRadius:'var(--r-md)',marginBottom:2,
                fontWeight:500,fontSize:'0.9rem',textDecoration:'none',
                color: pathname===link.href ? 'var(--saffron)' : '#374151',
                background: pathname===link.href ? 'var(--saffron-soft)' : 'transparent',
              }}
            >{link.label}</Link>
          ))}
          <Link href="/onboarding" className="btn btn-primary w-full"
            style={{marginTop:10,justifyContent:'center'}}
            onClick={()=>setOpen(false)}>
            Start My Journey
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width:768px) {
          .mobile-menu-btn { display:flex !important; }
        }
        @media (min-width:769px) {
          #mobile-menu { display:none !important; }
        }
      `}</style>
    </nav>
  );
}
