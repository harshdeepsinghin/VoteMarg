'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, HelpCircle, FileText, ChevronDown, ChevronRight, Lightbulb } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';

const glossary = [
  { term: 'EPIC Card', definition: 'Elector\'s Photo Identity Card — the official voter ID issued by the Election Commission of India (ECI). Required at polling booths.' },
  { term: 'EVM', definition: 'Electronic Voting Machine — used across India since 1999. Votes are stored electronically and cannot be tampered with. Replaced paper ballots.' },
  { term: 'VVPAT', definition: 'Voter Verifiable Paper Audit Trail — a device attached to EVMs that prints a paper slip showing your vote for 7 seconds for verification.' },
  { term: 'NOTA', definition: 'None of the Above — an option on every EVM since 2013 that allows you to reject all candidates without abstaining from voting.' },
  { term: 'Form 6', definition: 'The application form to register as a new voter on the electoral roll. Filed online at voterportal.eci.gov.in.' },
  { term: 'Form 8', definition: 'Application to correct or update details in the electoral roll — name spelling, address, photo, etc.' },
  { term: 'Electoral Roll', definition: 'The official list of all registered voters in a constituency, published by the ECI. Updated annually.' },
  { term: 'Lok Sabha', definition: 'The lower house of India\'s Parliament. 543 members elected directly by voters every 5 years. The Prime Minister commands a Lok Sabha majority.' },
  { term: 'Vidhan Sabha', definition: 'State legislative assembly. Elected by voters of a state. Each state has different numbers of seats (e.g., UP has 403).' },
  { term: 'Constituency', definition: 'A geographic area whose voters elect one representative to the Lok Sabha or Vidhan Sabha.' },
  { term: 'Booth Level Officer (BLO)', definition: 'An ECI-appointed local official responsible for maintaining the electoral roll in your polling area. Your first point of contact for registration issues.' },
  { term: 'Model Code of Conduct', definition: 'Guidelines issued by ECI that all parties and candidates must follow from the date of election announcement to the end of polling.' },
  { term: 'Postal Ballot', definition: 'Allows certain voters (senior citizens 85+, disabled, government on election duty) to vote by post instead of going to the booth.' },
  { term: 'NVSP', definition: 'National Voters\' Service Portal — voterportal.eci.gov.in — the official platform to register, check electoral roll, find booth, and download EPIC card.' },
  { term: 'Qualifying Date', definition: 'The date (1st Jan, Apr, Jul, Oct) as of which a voter must be 18 years old to register for that year\'s electoral roll.' },
];

const faqs = [
  {
    q: 'How do I check if my name is on the electoral roll?',
    a: 'Visit voterportal.eci.gov.in and click "Search Your Name in Electoral Roll." You can search by name, EPIC number, or mobile number. You can also call the ECI helpline at 1950.',
  },
  {
    q: 'I\'m turning 18 — when can I register to vote?',
    a: 'You can register if you are 18+ as on the qualifying date (1st January, 1st April, 1st July, or 1st October of the year). File Form 6 online at voterportal.eci.gov.in after your 18th birthday.',
  },
  {
    q: 'I moved to a new city. Do I need to re-register?',
    a: 'Yes. If you\'ve moved to a different assembly constituency (even within the same city), you must file Form 6 at the new address and Form 7 to delete your old entry. Filing at voterportal.eci.gov.in is easiest.',
  },
  {
    q: 'What ID can I bring if I don\'t have my EPIC card?',
    a: 'ECI accepts 12 alternative documents: Aadhaar, PAN card, Passport, Driving Licence, Government employee service ID, Bank/Post Office passbook with photo, MNREGA job card, Health Smart Card, Pension document with photo, NPR Smart Card, CGHS/ECHS photo card, or a letter from officials under Disability Act.',
  },
  {
    q: 'What is NOTA and how does it work?',
    a: 'NOTA (None of the Above) is the last option on every EVM ballot. If you press NOTA, your vote is counted but doesn\'t go to any candidate. Even if NOTA gets the most votes, the candidate with the most non-NOTA votes wins.',
  },
  {
    q: 'How does an EVM work?',
    a: 'An EVM has two units — a Control Unit with the presiding officer and a Ballot Unit with voters. You press the button next to your chosen candidate. The VVPAT unit shows a paper slip of your vote for 7 seconds for verification.',
  },
  {
    q: 'Can NRIs vote in Indian elections?',
    a: 'Yes! NRIs can register as overseas voters by filing Form 6A at voterportal.eci.gov.in with a valid Indian passport. However, they must vote in person at the polling station in their registered constituency.',
  },
  {
    q: 'What is the Model Code of Conduct?',
    a: 'The MCC is a set of ECI guidelines that all political parties and candidates must follow from the date elections are announced until results are declared. It prohibits using government resources for campaigning, making promises that violate existing law, and appealing to religion/caste.',
  },
];

const processSteps = [
  { icon: '🏛️', title: 'ECI Announces Elections', desc: 'The Election Commission of India announces the election schedule. Model Code of Conduct kicks in immediately.' },
  { icon: '📋', title: 'Voter Registration Closes', desc: 'Last date to register on the electoral roll (Form 6) or update details (Form 8). Usually 30 days before polling.' },
  { icon: '📣', title: 'Candidates File Nominations', desc: 'Candidates submit nomination papers, which are scrutinised. Candidates can withdraw before the deadline.' },
  { icon: '🔍', title: 'Campaign Period', desc: 'Parties and candidates campaign. ECI enforces Model Code of Conduct. Campaigning stops 48 hours before polling.' },
  { icon: '🗳️', title: 'Polling Day', desc: 'Voters go to their assigned booths and press a button on the EVM. VVPAT verifies the vote. Polls open 7 AM–6 PM typically.' },
  { icon: '📊', title: 'Vote Counting & Results', desc: 'EVM results are counted under ECI supervision. The candidate with the most votes wins (First-Past-The-Post system).' },
];

type Tab = 'process' | 'glossary' | 'faq';

export default function LearnPage() {
  const [activeTab, setActiveTab] = useState<Tab>('process');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [simpleMode, setSimpleMode] = useState(false);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'process', label: 'How It Works', icon: <BookOpen size={15} /> },
    { id: 'glossary', label: 'Glossary', icon: <FileText size={15} /> },
    { id: 'faq', label: 'FAQ', icon: <HelpCircle size={15} /> },
  ];

  return (
    <div className="min-h-screen page-gradient">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16" id="main-content">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl" aria-hidden="true">🇮🇳</span>
            <h1 className="text-3xl font-bold text-gray-900">Learn About Indian Elections</h1>
          </div>
          <p className="text-gray-500">Understand EVMs, NOTA, EPIC cards, the electoral roll, and how India votes.</p>
        </motion.div>

        {/* Simple Mode Toggle */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setSimpleMode(!simpleMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
              simpleMode ? 'border-orange-300 bg-orange-50 text-orange-700' : 'border-gray-200 bg-white text-gray-600 hover:border-orange-300'
            }`}
            aria-pressed={simpleMode}
            id="btn-simple-mode"
          >
            <Lightbulb size={14} aria-hidden="true" />
            {simpleMode ? 'Simplified Mode On' : 'Explain Simply'}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-gray-200 pb-px" role="tablist" aria-label="Learn sections">
          {tabs.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-xl transition-all relative ${
                activeTab === tab.id ? 'text-orange-600 bg-orange-50' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab.icon} {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full" style={{ background: 'var(--saffron)' }} />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Process */}
          {activeTab === 'process' && (
            <motion.div key="process" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} id="panel-process" role="tabpanel" aria-labelledby="tab-process">
              <div className="space-y-4">
                {processSteps.map((step, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.09 }} className="vm-card p-6 flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-2xl shrink-0" aria-hidden="true">{step.icon}</div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold" style={{ color: 'var(--saffron)' }}>PHASE {i + 1}</span>
                      </div>
                      <h2 className={`font-bold text-gray-900 mb-1 ${simpleMode ? 'text-xl' : 'text-lg'}`}>{step.title}</h2>
                      <p className={`text-gray-600 ${simpleMode ? 'text-base' : 'text-sm'}`}>{simpleMode ? step.desc.split('.')[0] + '.' : step.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Glossary */}
          {activeTab === 'glossary' && (
            <motion.div key="glossary" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} id="panel-glossary" role="tabpanel" aria-labelledby="tab-glossary">
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {glossary.map((item, i) => (
                  <motion.div key={item.term} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }} className="vm-card p-5">
                    <dt className="font-bold mb-1" style={{ color: 'var(--saffron)' }}>{item.term}</dt>
                    <dd className={`text-gray-600 ${simpleMode ? 'text-base' : 'text-sm'}`}>{item.definition}</dd>
                  </motion.div>
                ))}
              </dl>
            </motion.div>
          )}

          {/* FAQ */}
          {activeTab === 'faq' && (
            <motion.div key="faq" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} id="panel-faq" role="tabpanel" aria-labelledby="tab-faq">
              <div className="space-y-3">
                {faqs.map((faq, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="vm-card overflow-hidden">
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full flex items-center justify-between p-5 text-left"
                      aria-expanded={openFaq === i}
                      id={`faq-btn-${i}`}
                      aria-controls={`faq-answer-${i}`}
                    >
                      <span className="font-medium text-gray-900 pr-4">{faq.q}</span>
                      {openFaq === i
                        ? <ChevronDown size={16} style={{ color: 'var(--saffron)' }} className="shrink-0" aria-hidden="true" />
                        : <ChevronRight size={16} className="text-gray-400 shrink-0" aria-hidden="true" />}
                    </button>
                    <AnimatePresence>
                      {openFaq === i && (
                        <motion.div id={`faq-answer-${i}`} role="region" aria-labelledby={`faq-btn-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                          <p className={`px-5 pb-5 text-gray-600 ${simpleMode ? 'text-base' : 'text-sm'}`}>{faq.a}</p>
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
