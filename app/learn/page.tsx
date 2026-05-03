'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, HelpCircle, FileText, ChevronDown, ChevronRight, Lightbulb } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';

const fadeUp = {hidden:{opacity:0,y:16},show:{opacity:1,y:0}};

const glossary = [
  {term:'EPIC Card',        def:'Elector\'s Photo Identity Card — the official Voter ID issued by ECI. Required at polling booths; alternatively 12 other IDs accepted.'},
  {term:'EVM',              def:'Electronic Voting Machine — used across India since 1999. Votes stored electronically. Replaced paper ballots nationwide.'},
  {term:'VVPAT',            def:'Voter Verifiable Paper Audit Trail — prints a paper slip showing your vote for 7 seconds after you press the EVM button.'},
  {term:'NOTA',             def:'None of the Above — an option on every EVM since 2013. Allows you to reject all candidates without abstaining.'},
  {term:'Form 6',           def:'Application to register as a new voter on the electoral roll. Filed online at voterportal.eci.gov.in. Must be 18+ on qualifying date.'},
  {term:'Form 8',           def:'Application to correct or update details in the electoral roll — name, address, photo. Filed at voterportal.eci.gov.in.'},
  {term:'Electoral Roll',   def:'Official list of all registered voters in a constituency, published by ECI. Updated on four qualifying dates per year.'},
  {term:'Lok Sabha',        def:'Lower house of India\'s Parliament. 543 members elected directly every 5 years. PM commands a Lok Sabha majority.'},
  {term:'Vidhan Sabha',     def:'State legislative assembly elected by voters of a state. UP has 403 seats; MH has 288 seats; TN has 234 seats etc.'},
  {term:'Constituency',     def:'Geographic area whose voters elect one representative to Lok Sabha or Vidhan Sabha.'},
  {term:'BLO',              def:'Booth Level Officer — ECI-appointed local official maintaining the electoral roll in your polling area. First point of contact for registration issues.'},
  {term:'Model Code',       def:'MCC — guidelines all parties & candidates must follow from election announcement to results. Prohibits misuse of govt resources for campaigning.'},
  {term:'Postal Ballot',    def:'Allows voters aged 85+, disabled (40%+), govt on election duty, or essential services to vote by post instead of visiting the booth.'},
  {term:'NVSP',             def:'National Voters\' Service Portal — voterportal.eci.gov.in — register, check electoral roll, find booth, download EPIC card.'},
  {term:'Qualifying Date',  def:'1st Jan, Apr, Jul, or Oct as of which a voter must be 18+ to register for that year\'s electoral roll.'},
];

const faqs = [
  {q:'How do I check if my name is on the electoral roll?',
   a:'Visit voterportal.eci.gov.in and click "Search Your Name in Electoral Roll." Search by name, EPIC number, or mobile number. Or call ECI helpline 1950.'},
  {q:'I\'m turning 18 — when can I register?',
   a:'Register if you are 18+ as on the qualifying date (1st Jan, Apr, Jul, or Oct). File Form 6 online at voterportal.eci.gov.in after your 18th birthday.'},
  {q:'I moved to a new city. Do I need to re-register?',
   a:'Yes — if you\'ve moved to a different assembly constituency. File Form 6 at the new address and Form 7 to delete your old entry at voterportal.eci.gov.in.'},
  {q:'What ID can I bring if I don\'t have my EPIC card?',
   a:'ECI accepts 12 alternatives: Aadhaar, PAN, Passport, Driving Licence, Govt service ID, Bank passbook with photo, MNREGA job card, Health Smart Card, Pension document, NPR Smart Card, CGHS/ECHS card, or a letter under Disability Act.'},
  {q:'What is NOTA and how does it work?',
   a:'NOTA (None of the Above) is the last option on every EVM. Pressing NOTA is counted as a vote but doesn\'t help any candidate. Even if NOTA wins most votes, the candidate with the most non-NOTA votes still wins.'},
  {q:'How does an EVM work?',
   a:'An EVM has two units — a Control Unit with the presiding officer and a Ballot Unit for voters. Press the button next to your candidate. VVPAT shows a paper slip for 7 seconds to verify your vote.'},
  {q:'Can NRIs vote in Indian elections?',
   a:'Yes — NRIs can register as overseas voters via Form 6A at voterportal.eci.gov.in using a valid Indian passport. However they must vote in person at the polling station in their registered constituency.'},
  {q:'What is the Model Code of Conduct?',
   a:'ECI guidelines all parties and candidates must follow from election announcement until results. Prohibits using government resources for campaigning, promises violating law, and religious/caste appeals.'},
];

const process = [
  {icon:'🏛️',phase:'Phase 1',title:'ECI Announces Elections',     desc:'Election Commission announces schedule. Model Code of Conduct kicks in immediately from announcement date.'},
  {icon:'📋',phase:'Phase 2',title:'Voter Registration Closes',   desc:'Last date to register (Form 6) or update details (Form 8). Usually 30 days before polling day.'},
  {icon:'📣',phase:'Phase 3',title:'Candidates File Nominations', desc:'Candidates submit nomination papers, scrutinised by Returning Officer. Withdrawal possible before deadline.'},
  {icon:'🔍',phase:'Phase 4',title:'Campaign Period',             desc:'Parties and candidates campaign. ECI enforces MCC. Campaigning stops 48 hours before polling begins.'},
  {icon:'🗳️',phase:'Phase 5',title:'Polling Day',                 desc:'Voters go to assigned booths. Press button on EVM. VVPAT verifies the vote. Polls typically open 7 AM–6 PM.'},
  {icon:'📊',phase:'Phase 6',title:'Counting & Results',          desc:'EVM results counted under ECI supervision. Candidate with most votes wins (First-Past-The-Post). Follow live at results.eci.gov.in.'},
];

type Tab = 'process'|'glossary'|'faq';

export default function LearnPage() {
  const [tab,       setTab]    = useState<Tab>('process');
  const [openFaq,   setOpenFaq]= useState<number|null>(null);
  const [simple,    setSimple] = useState(false);

  const tabs:{id:Tab;label:string;icon:React.ReactNode}[]=[
    {id:'process',  label:'How It Works',  icon:<BookOpen size={15}/>},
    {id:'glossary', label:'Glossary',      icon:<FileText size={15}/>},
    {id:'faq',      label:'FAQ',           icon:<HelpCircle size={15}/>},
  ];

  return (
    <div className="page" style={{paddingTop:80}}>
      <Navbar/>
      <main id="main-content" style={{maxWidth:880,margin:'0 auto',padding:'40px 24px 80px'}}>

        {/* Header */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" style={{marginBottom:28}}>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
            <span style={{fontSize:22}}>🇮🇳</span>
            <h1 style={{fontSize:'1.75rem',margin:0}}>Learn About Indian Elections</h1>
          </div>
          <p style={{color:'#6B7280',margin:0,fontSize:'0.9rem'}}>Understand EVMs, NOTA, EPIC cards, the electoral roll, and how India votes.</p>
        </motion.div>

        {/* Simple mode toggle */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{delay:0.05}} style={{marginBottom:22}}>
          <button onClick={()=>setSimple(!simple)} id="btn-simple-mode" aria-pressed={simple}
            className="btn btn-ghost"
            style={{
              border:`1px solid ${simple?'#FFEDD5':'#E5E7EB'}`,
              background:simple?'#FFF7ED':'#fff',
              color:simple?'#F97316':'#6B7280',
              fontSize:'0.82rem',
            }}>
            <Lightbulb size={14}/> {simple?'Simplified Mode On':'Explain Simply'}
          </button>
        </motion.div>

        {/* Tab bar */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" transition={{delay:0.08}}
          style={{display:'flex',gap:4,marginBottom:24,borderBottom:'2px solid #F3F4F6',paddingBottom:0}} role="tablist">
          {tabs.map(t=>(
            <button key={t.id} id={`tab-${t.id}`} role="tab"
              aria-selected={tab===t.id} aria-controls={`panel-${t.id}`}
              onClick={()=>setTab(t.id)}
              style={{
                display:'flex',alignItems:'center',gap:6,
                padding:'10px 18px',fontSize:'0.875rem',fontWeight:600,
                border:'none',cursor:'pointer',borderRadius:'var(--r-md) var(--r-md) 0 0',
                background:tab===t.id?'#fff':'transparent',
                color:tab===t.id?'#F97316':'#9CA3AF',
                borderBottom:tab===t.id?'2px solid #F97316':'2px solid transparent',
                marginBottom:-2,
                transition:'all 0.15s ease',
                fontFamily:'inherit',
              }}>
              {t.icon} {t.label}
            </button>
          ))}
        </motion.div>

        <AnimatePresence mode="wait">
          {/* Process */}
          {tab==='process' && (
            <motion.div key="process" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}}
              id="panel-process" role="tabpanel" aria-labelledby="tab-process">
              <div style={{display:'flex',flexDirection:'column',gap:14}}>
                {process.map((step,i)=>(
                  <motion.div key={i} variants={fadeUp} initial="hidden" animate="show" transition={{delay:i*0.07}}
                    className="card" style={{padding:'22px 24px',display:'flex',gap:20,alignItems:'flex-start'}}>
                    <div style={{width:52,height:52,borderRadius:'var(--r-md)',background:'#FFF7ED',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.5rem',flexShrink:0}}>
                      {step.icon}
                    </div>
                    <div>
                      <div style={{fontSize:'0.7rem',fontWeight:800,color:'#F97316',letterSpacing:'0.07em',marginBottom:4,textTransform:'uppercase'}}>{step.phase}</div>
                      <h3 style={{margin:'0 0 6px',fontSize:simple?'1.15rem':'1rem'}}>{step.title}</h3>
                      <p style={{fontSize:simple?'1rem':'0.875rem',color:'#6B7280',margin:0,lineHeight:1.7}}>
                        {simple ? step.desc.split('.')[0]+'.' : step.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Glossary */}
          {tab==='glossary' && (
            <motion.div key="glossary" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}}
              id="panel-glossary" role="tabpanel" aria-labelledby="tab-glossary">
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:14}}>
                {glossary.map((item,i)=>(
                  <motion.div key={item.term} variants={fadeUp} initial="hidden" animate="show" transition={{delay:i*0.04}}
                    className="card" style={{padding:'18px 20px'}}>
                    <dt style={{fontWeight:700,color:'#F97316',marginBottom:6,fontSize:'0.875rem'}}>{item.term}</dt>
                    <dd style={{fontSize:simple?'0.95rem':'0.82rem',color:'#374151',lineHeight:1.7,margin:0}}>{item.def}</dd>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* FAQ */}
          {tab==='faq' && (
            <motion.div key="faq" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}}
              id="panel-faq" role="tabpanel" aria-labelledby="tab-faq">
              <div style={{display:'flex',flexDirection:'column',gap:10}}>
                {faqs.map((faq,i)=>(
                  <motion.div key={i} variants={fadeUp} initial="hidden" animate="show" transition={{delay:i*0.05}}
                    className="card" style={{overflow:'hidden'}}>
                    <button onClick={()=>setOpenFaq(openFaq===i?null:i)}
                      id={`faq-btn-${i}`} aria-expanded={openFaq===i} aria-controls={`faq-answer-${i}`}
                      style={{
                        width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',
                        padding:'18px 22px',border:'none',background:'none',cursor:'pointer',
                        textAlign:'left',fontFamily:'inherit',gap:16,
                      }}>
                      <span style={{fontWeight:600,fontSize:'0.9rem',color:'#111827',lineHeight:1.5}}>{faq.q}</span>
                      {openFaq===i
                        ? <ChevronDown size={16} style={{color:'#F97316',flexShrink:0}}/>
                        : <ChevronRight size={16} style={{color:'#9CA3AF',flexShrink:0}}/>}
                    </button>
                    <AnimatePresence>
                      {openFaq===i && (
                        <motion.div id={`faq-answer-${i}`} role="region" aria-labelledby={`faq-btn-${i}`}
                          initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}
                          transition={{duration:0.22}} style={{overflow:'hidden'}}>
                          <p style={{padding:'0 22px 18px',fontSize:simple?'0.95rem':'0.875rem',color:'#374151',lineHeight:1.75,margin:0}}>
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
