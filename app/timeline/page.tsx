'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ExternalLink, CheckCircle2, Clock, AlertTriangle, Calendar, Info } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import { generateTimeline, getNextAction, TimelineStep } from '@/lib/election/timelineEngine';
import { regionData } from '@/lib/election/regionData';
import { UserProfile, defaultProfile } from '@/lib/election/stateMachine';

const STATUS_META: Record<string,{label:string;color:string;border:string}> = {
  urgent:   {label:'Urgent',  color:'#FEF2F2',border:'#EF4444'},
  active:   {label:'To Do',   color:'#FFF7ED',border:'#F97316'},
  completed:{label:'Done',    color:'#F0FDF4',border:'#16A34A'},
  upcoming: {label:'Upcoming',color:'#FFFFFF', border:'#E5E7EB'},
  missed:   {label:'Missed',  color:'#F9FAFB',border:'#D1D5DB'},
};

const fadeUp = {hidden:{opacity:0,y:16},show:{opacity:1,y:0}};

export default function TimelinePage() {
  const [profile,   setProfile]   = useState<UserProfile>(defaultProfile());
  const [completed, setCompleted] = useState<string[]>([]);
  const [timeline,  setTimeline]  = useState<TimelineStep[]>([]);

  useEffect(()=>{
    const p = localStorage.getItem('vm_profile');
    const c = localStorage.getItem('vm_completed');
    if(p) setProfile(JSON.parse(p));
    if(c) setCompleted(JSON.parse(c));
  },[]);

  useEffect(()=>{
    if(profile.region){
      setTimeline(generateTimeline({
        regionCode:profile.region,
        isRegistered:profile.isRegistered??false,
        isFirstTimeVoter:profile.isFirstTimeVoter??true,
        hasEpicCard:profile.hasEpicCard??false,
        completedStepIds:completed,
      }));
    }
  },[profile,completed]);

  const markDone = (id:string)=>{
    const u=Array.from(new Set([...completed,id]));
    setCompleted(u);
    localStorage.setItem('vm_completed',JSON.stringify(u));
  };

  const region    = regionData[profile.region??'DEFAULT']??regionData['DEFAULT'];
  const elDate    = new Date(region.nextElectionDate);
  const daysLeft  = Math.max(0,Math.round((elDate.getTime()-Date.now())/86400000));
  const nextAction= getNextAction(timeline);

  const calendarUrl=(step:TimelineStep)=>{
    if(!step.dueDate) return null;
    const d=step.dueDate.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    const p=new URLSearchParams({action:'TEMPLATE',text:`[VoteMarg] ${step.title}`,dates:`${d}/${d}`,details:step.description});
    return `https://calendar.google.com/calendar/render?${p}`;
  };

  return (
    <div className="page" style={{paddingTop:80}}>
      <Navbar/>
      <main id="main-content" style={{maxWidth:760,margin:'0 auto',padding:'40px 24px 80px'}}>

        {/* Header */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" style={{marginBottom:28}}>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:4}}>
            <span style={{fontSize:22}}>🇮🇳</span>
            <h1 style={{fontSize:'1.75rem',margin:0}}>Your Election Timeline</h1>
          </div>
          <p style={{color:'#6B7280',fontSize:'0.875rem',margin:0}}>
            {region.name} · {region.typeOfElection} · Election on {elDate.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}
          </p>
        </motion.div>

        {/* Election countdown */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{delay:0.07}}
          className="card" style={{padding:'20px 24px',marginBottom:16,display:'flex',alignItems:'center',gap:20}}>
          <div style={{
            width:60,height:60,borderRadius:'var(--r-lg)',background:'#FFF7ED',
            display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',flexShrink:0
          }}>
            <span style={{fontSize:'1.2rem',fontWeight:900,color:'#F97316'}}>{daysLeft>999?'999+':daysLeft}</span>
            <span style={{fontSize:'0.65rem',color:'#9CA3AF',lineHeight:1}}>days left</span>
          </div>
          <div>
            <p style={{fontWeight:700,color:'#111827',margin:'0 0 2px'}}>{region.typeOfElection} Election — {region.name}</p>
            <p style={{fontSize:'0.825rem',color:'#6B7280',margin:0}}>
              {elDate.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · {region.pollHours}
            </p>
          </div>
        </motion.div>

        {/* Next action hint */}
        {nextAction && (
          <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{delay:0.1}}
            className="callout-warning" style={{marginBottom:16,display:'flex',gap:12,alignItems:'flex-start'}}>
            <AlertTriangle size={15} style={{flexShrink:0,marginTop:2}}/>
            <div>
              <p style={{fontWeight:700,margin:'0 0 2px',fontSize:'0.875rem'}}>Next Step: {nextAction.title}</p>
              <p style={{fontSize:'0.8rem',margin:0}}>{nextAction.description.split('.')[0]}.</p>
            </div>
          </motion.div>
        )}

        {/* ECI info note */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{delay:0.12}}
          className="callout-info" style={{marginBottom:24,display:'flex',gap:10,alignItems:'flex-start',fontSize:'0.82rem'}}>
          <Info size={14} style={{flexShrink:0,marginTop:2}}/>
          <span>All steps link to official ECI portals. Verify dates at <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer" style={{fontWeight:600}}>eci.gov.in</a> or call <strong>1950</strong>.</span>
        </motion.div>

        {/* Timeline steps */}
        {timeline.length===0 ? (
          <div className="card" style={{padding:'60px 32px',textAlign:'center'}}>
            <div style={{fontSize:'3rem',marginBottom:16}}>🗺️</div>
            <p style={{color:'#6B7280',fontWeight:500,marginBottom:20}}>Complete onboarding to see your personalised timeline.</p>
            <Link href="/onboarding" className="btn btn-primary">Go to Onboarding</Link>
          </div>
        ):(
          <ol style={{display:'flex',flexDirection:'column',gap:12,listStyle:'none',margin:0,padding:0}} aria-label="Election timeline">
            {timeline.map((step,i)=>{
              const meta=STATUS_META[step.status]??STATUS_META.upcoming;
              const cal=calendarUrl(step);
              return (
                <motion.li key={step.id} variants={fadeUp} initial="hidden" animate="show" transition={{delay:0.15+i*0.05}}
                  className="card"
                  style={{padding:'18px 22px',borderLeft:`3px solid ${meta.border}`,background:meta.color}}>
                  <div style={{display:'flex',alignItems:'flex-start',gap:14}}>
                    <span style={{fontSize:'1.5rem',flexShrink:0,marginTop:2}}>{step.icon}</span>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap',marginBottom:6}}>
                        <span style={{fontWeight:700,fontSize:'0.9rem',color:'#111827'}}>{step.title}</span>
                        {step.status==='urgent'    && <span className="badge badge-urgent">Urgent</span>}
                        {step.status==='completed' && <span className="badge badge-done">Done</span>}
                        {step.status==='active'    && <span className="badge badge-active">To Do</span>}
                        {!step.isRequired          && <span style={{fontSize:'0.7rem',color:'#9CA3AF'}}>Optional</span>}
                      </div>
                      <p style={{fontSize:'0.84rem',color:'#374151',margin:'0 0 8px',lineHeight:1.65}}>{step.description}</p>
                      {step.hindiLabel && <p style={{fontSize:'0.75rem',color:'#9CA3AF',margin:'0 0 8px'}}>{step.hindiLabel}</p>}
                      {step.dueDate && (
                        <div style={{display:'flex',alignItems:'center',gap:5,fontSize:'0.75rem',color:'#9CA3AF',marginBottom:10}}>
                          <Clock size={11}/>
                          Due by {step.dueDate.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}
                        </div>
                      )}
                      <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
                        {step.actionUrl && (
                          <a href={step.actionUrl} target="_blank" rel="noopener noreferrer"
                            className="btn btn-primary btn-sm" id={`timeline-action-${step.id}`}>
                            {step.actionLabel} <ExternalLink size={10}/>
                          </a>
                        )}
                        {cal && step.status!=='completed' && (
                          <a href={cal} target="_blank" rel="noopener noreferrer"
                            className="btn btn-ghost btn-sm" id={`cal-${step.id}`}>
                            <Calendar size={11}/> Add Reminder
                          </a>
                        )}
                        {step.status!=='completed' && (
                          <button onClick={()=>markDone(step.id)}
                            className="btn btn-ghost btn-sm"
                            style={{color:'#16A34A',border:'1px solid #BBF7D0'}}
                            id={`done-${step.id}`}>
                            <CheckCircle2 size={11}/> Mark Done
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        )}
      </main>
    </div>
  );
}
