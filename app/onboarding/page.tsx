'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ChevronRight, ChevronLeft, CheckCircle, Search } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import { applyUpdate, defaultProfile, UserProfile } from '@/lib/election/stateMachine';
import { regionData } from '@/lib/election/regionData';

const INDIAN_STATES = Object.values(regionData)
  .filter(r => r.code !== 'DEFAULT')
  .map(r => ({ code: r.code, name: r.name, seats: r.constituencyCount, type: r.typeOfElection }))
  .sort((a, b) => a.name.localeCompare(b.name));

const STEPS = [
  { id: 'state',         title: 'Where are you voting?',          subtitle: 'Select your state or UT' },
  { id: 'registered',    title: 'Are you on the Electoral Roll?', subtitle: 'Check at voterportal.eci.gov.in' },
  { id: 'epic',          title: 'Do you have your EPIC Card?',    subtitle: 'EPIC = Voter ID card issued by ECI' },
  { id: 'experience',    title: 'Is this your first election?',   subtitle: 'We\'ll tailor guidance based on experience' },
  { id: 'accessibility', title: 'Any accessibility needs?',       subtitle: 'We support simplified language and high contrast' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep]       = useState(0);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile());
  const [search, setSearch]   = useState('');

  const filtered = INDIAN_STATES.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const canAdvance = () => {
    if (step === 0) return !!profile.region;
    if (step === 1) return profile.isRegistered !== null;
    if (step === 2) return profile.hasEpicCard !== null;
    if (step === 3) return profile.isFirstTimeVoter !== null;
    return true;
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) { setStep(s => s + 1); }
    else { localStorage.setItem('vm_profile', JSON.stringify(profile)); router.push('/dashboard'); }
  };

  const update = (patch: Partial<Omit<UserProfile, 'state'>>) =>
    setProfile(prev => applyUpdate(prev, patch));

  const progress = ((step + 1) / STEPS.length) * 100;

  const stepIcons = ['🗺️','📋','🪪','🗳️','♿'];
  const reg = profile.region ? regionData[profile.region] : null;

  return (
    <div className="page" style={{paddingTop:80}}>
      <Navbar/>
      <main className="container" style={{maxWidth:640,margin:'0 auto',padding:'40px 24px 80px'}} id="main-content">

        {/* Progress header */}
        <div style={{marginBottom:32}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
            <span style={{fontSize:'0.8rem',fontWeight:600,color:'#9CA3AF'}}>Step {step+1} of {STEPS.length}</span>
            <span style={{fontSize:'0.8rem',fontWeight:700,color:'var(--saffron)'}}>{Math.round(progress)}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{width:`${progress}%`}}/>
          </div>
          <div style={{display:'flex',justifyContent:'space-between',marginTop:10}}>
            {STEPS.map((_,i) => (
              <div key={i}
                className={`step-dot ${i<step?'step-dot-done':i===step?'step-dot-active':'step-dot-future'}`}
                aria-label={`Step ${i+1}${i<step?' (done)':i===step?' (current)':''}`}
              >
                {i < step ? <CheckCircle size={13}/> : i+1}
              </div>
            ))}
          </div>
        </div>

        {/* Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}}
            transition={{duration:0.22}}
            className="card" style={{padding:'32px'}}
          >
            <div style={{marginBottom:24}}>
              <div style={{fontSize:'2.2rem',marginBottom:12}}>{stepIcons[step]}</div>
              <h2 style={{marginBottom:4,color:'#111827'}}>{STEPS[step].title}</h2>
              <p style={{fontSize:'0.85rem',color:'#9CA3AF',margin:0}}>{STEPS[step].subtitle}</p>
            </div>

            {/* Step 0 — State */}
            {step === 0 && (
              <div>
                <div style={{position:'relative',marginBottom:12}}>
                  <Search size={15} style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'#9CA3AF'}}/>
                  <input className="input" style={{paddingLeft:36}} placeholder="Search your state…"
                    value={search} onChange={e=>setSearch(e.target.value)} id="state-search"/>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,maxHeight:280,overflowY:'auto'}}>
                  {filtered.map(s => (
                    <button key={s.code} id={`state-${s.code}`}
                      className={`chip${profile.region===s.code?' selected':''}`}
                      onClick={()=>update({region:s.code, constituencyType: s.type})}
                    >
                      <div style={{fontWeight:600,fontSize:'0.875rem'}}>{s.name}</div>
                      <div style={{fontSize:'0.72rem',opacity:0.65,marginTop:2}}>{s.type} · {s.seats} seats</div>
                    </button>
                  ))}
                </div>
                {reg && (
                  <div className="callout-success" style={{marginTop:12,display:'flex',gap:8,alignItems:'center',fontSize:'0.85rem'}}>
                    <CheckCircle size={14}/>
                    <span><strong>{reg.name}</strong> selected · Next election: {new Date(reg.nextElectionDate).toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</span>
                  </div>
                )}
              </div>
            )}

            {/* Step 1 — Electoral Roll */}
            {step === 1 && (
              <div style={{display:'flex',flexDirection:'column',gap:10}}>
                {[
                  {v:true,  id:'reg-y', icon:'✅', label:'Yes, my name is on the electoral roll', sub:"Verified at voterportal.eci.gov.in"},
                  {v:false, id:'reg-n', icon:'❌', label:'No, I\'m not registered yet',           sub:"I need to submit Form 6"},
                  {v:null,  id:'reg-u', icon:'❓', label:'I\'m not sure',                          sub:"I'll help you check"},
                ].map(o=>(
                  <button key={o.id} id={o.id}
                    className={`chip${profile.isRegistered===o.v?' selected':''}`}
                    onClick={()=>update({isRegistered: o.v as boolean|null})}
                    style={{display:'flex',alignItems:'flex-start',gap:12}}
                  >
                    <span style={{fontSize:'1.2rem'}}>{o.icon}</span>
                    <div><div style={{fontWeight:600}}>{o.label}</div><div style={{fontSize:'0.75rem',opacity:0.65,marginTop:2}}>{o.sub}</div></div>
                  </button>
                ))}
                <div className="callout-info" style={{marginTop:4,fontSize:'0.8rem'}}>
                  💡 Check at <a href="https://voterportal.eci.gov.in" target="_blank" rel="noopener noreferrer">voterportal.eci.gov.in</a>
                </div>
              </div>
            )}

            {/* Step 2 — EPIC Card */}
            {step === 2 && (
              <div style={{display:'flex',flexDirection:'column',gap:10}}>
                {[
                  {v:true,  id:'epic-y', icon:'🪪', label:'Yes, I have my EPIC card (Voter ID)', sub:"Card issued by ECI"},
                  {v:false, id:'epic-n', icon:'📬', label:"No, I don't have it yet",             sub:"Apply at voterportal.eci.gov.in"},
                ].map(o=>(
                  <button key={o.id} id={o.id}
                    className={`chip${profile.hasEpicCard===o.v?' selected':''}`}
                    onClick={()=>update({hasEpicCard:o.v})}
                    style={{display:'flex',alignItems:'flex-start',gap:12}}
                  >
                    <span style={{fontSize:'1.2rem'}}>{o.icon}</span>
                    <div><div style={{fontWeight:600}}>{o.label}</div><div style={{fontSize:'0.75rem',opacity:0.65,marginTop:2}}>{o.sub}</div></div>
                  </button>
                ))}
                <div className="callout-info" style={{marginTop:4,fontSize:'0.8rem'}}>
                  💡 No EPIC card? ECI accepts 12 alternative IDs on Election Day — including Aadhaar, PAN, Passport and Driving Licence.
                </div>
              </div>
            )}

            {/* Step 3 — First time */}
            {step === 3 && (
              <div style={{display:'flex',flexDirection:'column',gap:10}}>
                {[
                  {v:true,  id:'exp-first', icon:'🌱', label:'Yes, first time voter!', sub:"Give me extra guidance"},
                  {v:false, id:'exp-exp',   icon:'🗳️', label:'No, I\'ve voted before', sub:"Just a quick checklist please"},
                ].map(o=>(
                  <button key={o.id} id={o.id}
                    className={`chip${profile.isFirstTimeVoter===o.v?' selected':''}`}
                    onClick={()=>update({isFirstTimeVoter:o.v})}
                    style={{display:'flex',alignItems:'flex-start',gap:12}}
                  >
                    <span style={{fontSize:'1.2rem'}}>{o.icon}</span>
                    <div><div style={{fontWeight:600}}>{o.label}</div><div style={{fontSize:'0.75rem',opacity:0.65,marginTop:2}}>{o.sub}</div></div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 4 — Accessibility */}
            {step === 4 && (
              <div style={{display:'flex',flexDirection:'column',gap:10}}>
                {[
                  {v:'standard',      id:'a11y-std',  icon:'👤', label:'Standard mode',       sub:"Default layout and font size"},
                  {v:'simplified',    id:'a11y-simp', icon:'📖', label:'Simplified language',  sub:"Larger text, simpler explanations"},
                  {v:'high-contrast', id:'a11y-hc',   icon:'👁️',  label:'High contrast',        sub:"Stronger colours for better visibility"},
                ].map(o=>(
                  <button key={o.id} id={o.id}
                    className={`chip${profile.accessibilityMode===o.v?' selected':''}`}
                    onClick={()=>update({accessibilityMode:o.v as UserProfile['accessibilityMode']})}
                    style={{display:'flex',alignItems:'flex-start',gap:12}}
                  >
                    <span style={{fontSize:'1.2rem'}}>{o.icon}</span>
                    <div><div style={{fontWeight:600}}>{o.label}</div><div style={{fontSize:'0.75rem',opacity:0.65,marginTop:2}}>{o.sub}</div></div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Nav buttons */}
        <div style={{display:'flex',justifyContent:'space-between',marginTop:20}}>
          <button onClick={()=>setStep(s=>s-1)} disabled={step===0}
            className="btn btn-ghost" style={{opacity:step===0?0.3:1}} id="btn-back">
            <ChevronLeft size={15}/> Back
          </button>
          <button onClick={handleNext} disabled={!canAdvance()}
            className="btn btn-primary" style={{opacity:canAdvance()?1:0.35}} id="btn-next">
            {step===STEPS.length-1 ? 'View My Roadmap' : 'Next'}
            <ChevronRight size={15}/>
          </button>
        </div>
      </main>
    </div>
  );
}
