'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, AlertTriangle, ExternalLink } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import { UserProfile, defaultProfile, stateLabel, stateDescription } from '@/lib/election/stateMachine';
import { generateTimeline, getNextAction, TimelineStep } from '@/lib/election/timelineEngine';
import { regionData } from '@/lib/election/regionData';
import ImpactMetrics from '@/components/ImpactMetrics';
import ShareButton from '@/components/ShareButton';

const fadeUp = { hidden:{opacity:0,y:20}, show:{opacity:1,y:0} };

export default function DashboardPage() {
  const [profile, setProfile]     = useState<UserProfile>(defaultProfile());
  const [timeline, setTimeline]   = useState<TimelineStep[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    const p = localStorage.getItem('vm_profile');
    const c = localStorage.getItem('vm_completed');
    if (p) setProfile(JSON.parse(p));
    if (c) setCompleted(JSON.parse(c));
  }, []);

  useEffect(() => {
    if (profile.region) {
      setTimeline(generateTimeline({
        regionCode: profile.region,
        isRegistered: profile.isRegistered ?? false,
        isFirstTimeVoter: profile.isFirstTimeVoter ?? true,
        hasEpicCard: profile.hasEpicCard ?? false,
        completedStepIds: completed,
      }));
    }
  }, [profile, completed]);

  const markDone = (id: string) => {
    const u = Array.from(new Set([...completed, id]));
    setCompleted(u);
    localStorage.setItem('vm_completed', JSON.stringify(u));
  };

  const region = regionData[profile.region ?? 'DEFAULT'] ?? regionData['DEFAULT'];
  const nextAction = getNextAction(timeline);
  const doneCount  = timeline.filter(s => s.status === 'completed').length;
  const pct        = timeline.length > 0 ? Math.round((doneCount/timeline.length)*100) : 0;
  const daysLeft   = Math.max(0, Math.round((new Date(region.nextElectionDate).getTime()-Date.now())/86400000));

  const statCards = [
    { icon:'📅', label:'Days to Election', value: daysLeft>999?'999+':String(daysLeft), accent: daysLeft<30?'#EF4444':'#111827' },
    { icon:'✅', label:'Steps Done',        value:`${doneCount}/${timeline.length}`,     accent:'#16A34A' },
    { icon:'📊', label:'Progress',          value:`${pct}%`,                             accent:'#F97316' },
    { icon:'🏛️', label:'Constituency',      value:region.typeOfElection,                 accent:'#2563EB' },
  ];

  const quickLinks = [
    { icon:'🗳️', title:'Voter Portal',      url:'https://voters.eci.gov.in',        id:'ql-portal' },
    { icon:'📍', title:'Find My Booth',     url:region.pollingLocatorUrl,                id:'ql-booth' },
    { icon:'📊', title:'Election Results',  url:'https://results.eci.gov.in',            id:'ql-results' },
    { icon:'📋', title:'Register (Form 6)', url:region.registrationUrl,                  id:'ql-form6' },
    { icon:'🪪', title:'Apply EPIC Card',   url:region.idInfoUrl,                        id:'ql-epic' },
    { icon:'📞', title:'ECI Helpline 1950', url:'tel:1950',                              id:'ql-helpline' },
  ];

  const statusBorder: Record<string,string> = {
    urgent:'#EF4444', active:'#F97316', completed:'#16A34A', upcoming:'#E5E7EB', missed:'#D1D5DB',
  };

  return (
    <div className="page" style={{paddingTop:80}}>
      <Navbar/>
      <main id="main-content" style={{maxWidth:900,margin:'0 auto',padding:'40px 24px 80px'}}>

        {/* Header */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" style={{marginBottom:32,display:'flex',alignItems:'flex-start',justifyContent:'space-between',flexWrap:'wrap',gap:12}}>
          <div>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
              <span style={{fontSize:24}}>🇮🇳</span>
              <h1 style={{fontSize:'1.75rem',margin:0}}>Your Voter Dashboard</h1>
            </div>
            <p style={{color:'#6B7280',fontSize:'0.9rem',margin:0}}>
              {region.name} · {region.typeOfElection} · {stateLabel(profile.state)}
            </p>
            <p style={{color:'#9CA3AF',fontSize:'0.82rem',marginTop:4}}>{stateDescription(profile.state)}</p>
          </div>
          <Link href="/onboarding" className="btn btn-ghost" id="btn-edit-profile" style={{fontSize:'0.82rem',marginTop:4}}>
            Edit Profile
          </Link>
        </motion.div>

        {/* Stat cards — responsive: 4-col desktop, 2-col mobile */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{delay:0.05}}
          className="stat-row" style={{marginBottom:20}}>
          {statCards.map((s,i)=>(
            <div key={i} className="card" style={{padding:'18px 16px',textAlign:'center'}}>
              <div style={{fontSize:'1.5rem',marginBottom:6}}>{s.icon}</div>
              <div style={{fontSize:'1.35rem',fontWeight:900,color:s.accent}}>{s.value}</div>
              <div style={{fontSize:'0.72rem',color:'#9CA3AF',marginTop:3}}>{s.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Progress bar */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{delay:0.1}}
          className="card" style={{padding:'20px 24px',marginBottom:20}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
            <span style={{fontWeight:600,fontSize:'0.875rem',color:'#374151'}}>Overall Journey Progress</span>
            <span style={{fontWeight:800,color:'#F97316',fontSize:'0.9rem'}}>{pct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{width:`${pct}%`}} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}/>
          </div>
        </motion.div>

        {/* Next action banner */}
        {nextAction && (
          <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{delay:0.12}}
            className="card" style={{padding:'20px 24px',marginBottom:20,borderLeft:`4px solid ${nextAction.status==='urgent'?'#EF4444':'#F97316'}`}}>
            <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:16,flexWrap:'wrap'}}>
              <div style={{display:'flex',gap:14,alignItems:'flex-start'}}>
                <span style={{fontSize:'1.8rem',flexShrink:0}}>{nextAction.icon}</span>
                <div>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4,flexWrap:'wrap'}}>
                    <span style={{fontSize:'0.7rem',fontWeight:700,color:'#9CA3AF',textTransform:'uppercase',letterSpacing:'0.05em'}}>Next Step</span>
                    {nextAction.status==='urgent' && (
                      <span className="badge badge-urgent">
                        <AlertTriangle size={9}/> Urgent
                      </span>
                    )}
                  </div>
                  <h3 style={{margin:'0 0 6px',color:'#111827'}}>{nextAction.title}</h3>
                  <p style={{fontSize:'0.85rem',color:'#6B7280',margin:0,lineHeight:1.6}}>{nextAction.description}</p>
                  {nextAction.hindiLabel && <p style={{fontSize:'0.75rem',color:'#9CA3AF',marginTop:4,margin:'4px 0 0'}}>{nextAction.hindiLabel}</p>}
                </div>
              </div>
              {nextAction.actionUrl && (
                <a href={nextAction.actionUrl} target="_blank" rel="noopener noreferrer"
                  className="btn btn-primary btn-sm" style={{flexShrink:0}}>
                  {nextAction.actionLabel} <ExternalLink size={11}/>
                </a>
              )}
            </div>
          </motion.div>
        )}

        {/* Quick links */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{delay:0.15}}
          style={{marginBottom:32}}>
          <h3 style={{fontSize:'0.85rem',fontWeight:700,color:'#9CA3AF',textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:12}}>Quick Links</h3>
          <div className="quick-links-grid">
            {quickLinks.map(l=>(
              <a key={l.id} id={l.id} href={l.url} target="_blank" rel="noopener noreferrer"
                className="card"
                style={{padding:'14px 16px',display:'flex',alignItems:'center',gap:10,textDecoration:'none',transition:'all 0.15s ease',cursor:'pointer'}}>
                <span style={{fontSize:'1.2rem',flexShrink:0}}>{l.icon}</span>
                <span style={{fontSize:'0.83rem',fontWeight:600,color:'#374151'}}>{l.title}</span>
                <ExternalLink size={11} style={{color:'#D1D5DB',marginLeft:'auto',flexShrink:0}}/>
              </a>
            ))}
          </div>
        </motion.div>

        {/* Checklist */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14}}>
          <h2 style={{fontSize:'1.1rem',margin:0}}>Your Voter Checklist</h2>
          <Link href="/timeline" className="btn btn-ghost" style={{fontSize:'0.82rem',color:'#F97316',gap:4}}>
            Full Timeline <ArrowRight size={13}/>
          </Link>
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          {timeline.length===0 ? (
            <div className="card" style={{padding:'48px',textAlign:'center',color:'#9CA3AF'}}>
              <div style={{fontSize:'2.5rem',marginBottom:12}}>🗺️</div>
              <p style={{marginBottom:16,fontWeight:500}}>Complete onboarding to see your checklist</p>
              <Link href="/onboarding" className="btn btn-primary">Start Onboarding</Link>
            </div>
          ) : timeline.slice(0,6).map((step,i)=>(
            <motion.div key={step.id} variants={fadeUp} initial="hidden" animate="show" transition={{delay:0.18+i*0.06}}
              className="card" style={{padding:'16px 20px',borderLeft:`3px solid ${statusBorder[step.status]||'#E5E7EB'}`}}>
              <div style={{display:'flex',alignItems:'center',gap:14}}>
                <span style={{fontSize:'1.4rem',flexShrink:0}}>{step.icon}</span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap',marginBottom:2}}>
                    <span style={{fontWeight:600,fontSize:'0.875rem',color:'#111827'}}>{step.title}</span>
                    {step.status==='urgent'    && <span className="badge badge-urgent">Urgent</span>}
                    {step.status==='completed' && <span className="badge badge-done">Done</span>}
                  </div>
                  {step.dueDate && (
                    <div style={{display:'flex',alignItems:'center',gap:4,fontSize:'0.75rem',color:'#9CA3AF'}}>
                      <Clock size={11}/> {step.dueDate.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}
                    </div>
                  )}
                </div>
                {step.status!=='completed' && (
                  <button onClick={()=>markDone(step.id)}
                    style={{border:'none',background:'none',cursor:'pointer',padding:6,borderRadius:'var(--r-sm)',color:'#D1D5DB',transition:'all 0.15s ease',flexShrink:0}}
                    aria-label={`Mark "${step.title}" done`}>
                    <CheckCircle2 size={18}/>
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {timeline.length>6 && (
          <Link href="/timeline" className="btn btn-outline" style={{marginTop:16,justifyContent:'center',width:'100%'}}>
            View all {timeline.length} steps <ArrowRight size={14}/>
          </Link>
        )}

        <ImpactMetrics />
        <ShareButton />
      </main>
    </div>
  );
}
