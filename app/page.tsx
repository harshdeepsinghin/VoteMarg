'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight, Shield, Zap, Globe, CheckCircle, MapPin,
  Calendar, MessageSquare, Clock, ChevronRight, Users
} from 'lucide-react';

/* ── Framer variants with always-visible fallback ────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0 },
};

const stagger = {
  show: { transition: { staggerChildren: 0.1 } },
};

const features = [
  { icon: <Zap size={22}/>, title: 'Personalised Voter Roadmap', desc: 'Answer 5 quick questions and get a step-by-step plan built for your state and constituency.', color: '#FFF7ED', accent: '#F97316' },
  { icon: <Clock size={22}/>, title: 'Smart Deadline Tracker', desc: 'Never miss registration, EPIC card, or Election Day deadlines — all tracked automatically.', color: '#F0FDF4', accent: '#16A34A' },
  { icon: <MessageSquare size={22}/>, title: 'AI Election Assistant', desc: 'Ask anything in plain language — EVM, NOTA, Form 6, polling booth. Powered by Google Gemini.', color: '#EFF6FF', accent: '#2563EB' },
  { icon: <MapPin size={22}/>, title: 'State-Specific Guidance', desc: 'Real ECI rules, deadlines and CEO portals for every Indian state — Maharashtra to Tamil Nadu.', color: '#F5F3FF', accent: '#7C3AED' },
  { icon: <Calendar size={22}/>, title: 'Google Calendar Reminders', desc: 'Add any election deadline to your Google Calendar with a single click.', color: '#FDF2F8', accent: '#DB2777' },
  { icon: <Globe size={22}/>, title: 'Accessible & Inclusive', desc: 'Simplified mode, high contrast, and voice input. Built for every Indian voter, everywhere.', color: '#FFF7ED', accent: '#D97706' },
];

const indianStats = [
  { value: '96.8Cr+', label: 'Registered voters', icon: '🗳️' },
  { value: '10.5L+',  label: 'Polling stations', icon: '🏛️' },
  { value: '543',     label: 'Lok Sabha seats', icon: '🏅' },
  { value: 'Free',    label: 'Always free', icon: '✅' },
];

const howItWorks = [
  { step: '01', icon: '✍️', title: 'Tell Us About Yourself', desc: 'Select your state, whether you\'re on the electoral roll, and if you have your EPIC (Voter ID) card.' },
  { step: '02', icon: '🗺️', title: 'Get Your Voter Roadmap', desc: 'Receive a personalised step-by-step plan — Form 6, EPIC card, booth location and more.' },
  { step: '03', icon: '🗳️', title: 'Vote with Confidence', desc: 'Use the AI assistant for any question, track deadlines, and arrive at your booth fully prepared.' },
];

const trustPoints = [
  'Non-partisan — no political endorsements, ever',
  'All AI responses cite official ECI / state CEO sources',
  'No Aadhaar or personal data stored without consent',
  'Based on official Election Commission of India guidelines',
  '"Verify with ECI" notice on all critical information',
  'Rate-limited AI to prevent misuse',
];

export default function HomePage() {
  return (
    <div className="page hero-bg">
      {/* Tricolour */}
      <div className="tricolour" aria-hidden="true"/>

      {/* ── Navbar ────────────────────────────────────────────────────────── */}
      <nav style={{
        position:'fixed', top:3, left:0, right:0, zIndex:100,
        background:'rgba(255,255,255,0.88)', backdropFilter:'blur(16px)',
        borderBottom:'1px solid #E5E7EB'
      }}>
        <div className="container" style={{display:'flex',alignItems:'center',justifyContent:'space-between',height:56}}>
          <Link href="/" style={{display:'flex',alignItems:'center',gap:8,textDecoration:'none'}} aria-label="VoteMarg home">
            <span style={{fontSize:22}}>🇮🇳</span>
            <span style={{fontSize:'1.15rem',fontWeight:900,color:'#111827'}}>
              Vote<span style={{color:'var(--saffron)'}}>Marg</span>
            </span>
            <span style={{fontSize:'0.65rem',fontWeight:700,color:'#9CA3AF',border:'1px solid #E5E7EB',padding:'1px 6px',borderRadius:4}}>BETA</span>
          </Link>
          <div style={{display:'flex',alignItems:'center',gap:6}}>
            <Link href="/learn" className="btn btn-ghost" id="nav-learn">Learn</Link>
            <Link href="/assistant" className="btn btn-ghost" id="nav-assistant">AI Help</Link>
            <Link href="/onboarding" className="btn btn-primary btn-sm" id="nav-cta">
              Start Now <ChevronRight size={13}/>
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section style={{paddingTop:'100px',paddingBottom:'80px'}}>
        <div className="container" style={{textAlign:'center',maxWidth:780,margin:'0 auto'}}>
          <motion.div variants={stagger} initial="hidden" animate="show">
            <motion.div variants={fadeUp}>
              <div style={{
                display:'inline-flex',alignItems:'center',gap:8,
                background:'#FFF7ED',border:'1px solid #FFEDD5',
                borderRadius:999,padding:'6px 16px',marginBottom:24,
                fontSize:'0.825rem',fontWeight:600,color:'var(--saffron)'
              }}>
                🇮🇳 Built for India · Powered by Google Gemini & Firebase
              </div>
            </motion.div>

            <motion.h1 variants={fadeUp} style={{marginBottom:20,color:'#111827'}}>
              Your vote.<br/>
              <span className="shimmer">Your voice. Your Marg.</span>
            </motion.h1>

            <motion.p variants={fadeUp} style={{
              fontSize:'1.15rem',color:'#4B5563',maxWidth:580,
              margin:'0 auto 36px',lineHeight:1.75
            }}>
              VoteMarg guides every Indian voter — from checking your name on the electoral roll
              to finding your polling booth on Election Day.{' '}
              <strong style={{color:'#111827'}}>Step by step. In your language.</strong>
            </motion.p>

            <motion.div variants={fadeUp} style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap'}}>
              <Link href="/onboarding" className="btn btn-primary btn-lg" id="hero-cta-start"
                style={{boxShadow:'var(--shadow-saffron-lg)'}}>
                शुरू करें — Start My Journey
                <ArrowRight size={18}/>
              </Link>
              <Link href="/learn" className="btn btn-outline btn-lg" id="hero-cta-learn">
                Learn About Elections
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.5}}
            style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,marginTop:56}}
          >
            {indianStats.map((s,i)=>(
              <div key={i} className="stat-pill">
                <span style={{fontSize:22,marginBottom:4}}>{s.icon}</span>
                <span style={{fontSize:'1.35rem',fontWeight:900,color:'#111827'}}>{s.value}</span>
                <span style={{fontSize:'0.72rem',color:'#6B7280',textAlign:'center',marginTop:2}}>{s.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────────────── */}
      <section style={{padding:'72px 0',background:'#F8F7F3'}}>
        <div className="container">
          <div style={{textAlign:'center',marginBottom:48}}>
            <h2 style={{color:'#111827',marginBottom:10}}>Everything a Voter Needs</h2>
            <p style={{color:'#6B7280',fontSize:'1.05rem'}}>From first-time voters to experienced citizens — VoteMarg works for everyone.</p>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:20}}>
            {features.map((f,i)=>(
              <motion.div
                key={i}
                initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.1+i*0.07}}
                className="card card-hover"
                style={{padding:'24px',cursor:'default'}}
              >
                <div className="icon-box" style={{background:f.color,marginBottom:16}}>
                  <span style={{color:f.accent}}>{f.icon}</span>
                </div>
                <h3 style={{marginBottom:8,color:'#111827'}}>{f.title}</h3>
                <p style={{fontSize:'0.875rem',color:'#6B7280',lineHeight:1.65}}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="divider"/>

      {/* ── Indian Facts ───────────────────────────────────────────────────── */}
      <section style={{padding:'64px 0'}}>
        <div className="container">
          <div style={{textAlign:'center',marginBottom:40}}>
            <h2 style={{color:'#111827',marginBottom:8}}>Did You Know?</h2>
            <p style={{color:'#6B7280'}}>India runs the world's largest democratic election.</p>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:20,maxWidth:960,margin:'0 auto'}}>
            {[
              { icon:'🏛️', fact:'India has 543 Lok Sabha constituencies and 4,120 Vidhan Sabha seats across 28 states and 8 UTs.' },
              { icon:'📱', fact:'You can register to vote, check your name, and find your booth at voterportal.eci.gov.in — completely free.' },
              { icon:'✊', fact:'NOTA (None of the Above) is an option on every EVM since 2013 — you can reject all candidates without abstaining.' },
            ].map((item,i)=>(
              <motion.div
                key={i}
                initial={{opacity:0,scale:0.97}} animate={{opacity:1,scale:1}} transition={{delay:0.1+i*0.1}}
                className="card"
                style={{padding:'24px 28px',display:'flex',gap:20,alignItems:'flex-start'}}
              >
                <span style={{fontSize:'2rem',flexShrink:0}}>{item.icon}</span>
                <p style={{fontSize:'0.9rem',color:'#374151',lineHeight:1.7,margin:0}}>{item.fact}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="divider"/>

      {/* ── How it works ───────────────────────────────────────────────────── */}
      <section style={{padding:'72px 0',background:'#F8F7F3'}}>
        <div className="container" style={{maxWidth:900,margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:48}}>
            <h2 style={{color:'#111827'}}>How VoteMarg Works</h2>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:24}}>
            {howItWorks.map((item,i)=>(
              <motion.div
                key={i}
                initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.1+i*0.12}}
                className="card"
                style={{padding:'32px 28px',textAlign:'center'}}
              >
                <div style={{fontSize:'0.7rem',fontWeight:800,color:'var(--saffron)',letterSpacing:'0.08em',marginBottom:16}}>STEP {item.step}</div>
                <div style={{fontSize:'2.5rem',marginBottom:16}}>{item.icon}</div>
                <h3 style={{marginBottom:10,color:'#111827'}}>{item.title}</h3>
                <p style={{fontSize:'0.875rem',color:'#6B7280',lineHeight:1.65,margin:0}}>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust ─────────────────────────────────────────────────────────── */}
      <section style={{padding:'72px 0'}}>
        <div className="container" style={{maxWidth:860,margin:'0 auto'}}>
          <motion.div
            initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
            className="card"
            style={{padding:'36px',borderLeft:'4px solid var(--india-green)'}}
          >
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
              <Shield size={20} style={{color:'var(--india-green)',flexShrink:0}}/>
              <h3 style={{color:'#111827',margin:0}}>Built with Responsibility</h3>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:12}}>
              {trustPoints.map((item,i)=>(
                <div key={i} style={{display:'flex',alignItems:'flex-start',gap:10,fontSize:'0.875rem',color:'#374151'}}>
                  <CheckCircle size={14} style={{color:'var(--india-green)',marginTop:2,flexShrink:0}}/>
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────────────────────────────── */}
      <section className="saffron-bg" style={{padding:'72px 24px'}}>
        <div style={{textAlign:'center',maxWidth:600,margin:'0 auto'}}>
          <div style={{fontSize:'3rem',marginBottom:16}}>🇮🇳</div>
          <h2 style={{color:'#fff',marginBottom:12,fontSize:'clamp(1.6rem,4vw,2.4rem)'}}>
            जागरूक मतदाता बनें
          </h2>
          <p style={{color:'rgba(255,255,255,0.85)',fontSize:'1.05rem',marginBottom:32,lineHeight:1.7}}>
            Become an informed voter. It takes 2 minutes to build your personalised election roadmap.
          </p>
          <Link href="/onboarding" className="btn btn-white btn-lg" id="cta-final">
            Get Started — It's Free
            <ArrowRight size={18}/>
          </Link>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer style={{
        borderTop:'1px solid #E5E7EB', padding:'28px 24px',
        textAlign:'center', background:'#FAFAF8'
      }}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:6,marginBottom:6}}>
          <span>🇮🇳</span>
          <strong style={{color:'#374151'}}>VoteMarg</strong>
          <span style={{color:'#9CA3AF',fontSize:'0.85rem'}}>· Made with ❤️ for Indian democracy</span>
        </div>
        <p style={{fontSize:'0.775rem',color:'#9CA3AF',lineHeight:1.6}}>
          Not affiliated with ECI, any political party, or government body.
          Always verify with <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer">eci.gov.in</a>.
          Built with Google Gemini, Firebase &amp; Cloud Run.
        </p>
      </footer>
    </div>
  );
}
