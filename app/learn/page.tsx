'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, HelpCircle, FileText, ChevronDown, ChevronRight, Lightbulb } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';

const glossary = [
  { term: 'Absentee Ballot', definition: 'A vote cast by a voter who is unable to be at the polling place on Election Day. Also called a mail-in ballot.' },
  { term: 'Ballot', definition: 'The official document (paper or electronic) used to cast votes in an election.' },
  { term: 'Caucus', definition: 'A local meeting where registered members of a political party select candidates and decide party positions.' },
  { term: 'Constituency', definition: 'A group of people who are represented by an elected official. Also called a district or precinct.' },
  { term: 'Early Voting', definition: 'Voting before the official Election Day, usually at designated early voting locations.' },
  { term: 'Electoral College', definition: 'The body of electors established by the Constitution that formally elects the President and Vice President of the United States.' },
  { term: 'General Election', definition: 'A regularly scheduled election in which voters cast ballots to choose among candidates from different parties.' },
  { term: 'Initiative', definition: 'A ballot measure proposed by citizens through a petition process to create or change laws.' },
  { term: 'Precinct', definition: 'A geographic area used as a unit for organizing elections. Voters are assigned to a specific precinct.' },
  { term: 'Primary Election', definition: 'An election that narrows the field of candidates before the general election. Used to select a party\'s candidates.' },
  { term: 'Poll', definition: 'The place where people go to vote on Election Day, also called a polling place or polling station.' },
  { term: 'Proposition', definition: 'A ballot measure that proposes a change to existing law or creates a new law, decided by voters.' },
  { term: 'Recall Election', definition: 'An election in which voters can remove an elected official from office before their term ends.' },
  { term: 'Referendum', definition: 'A vote by the general public on a specific question or policy, often on a proposed law or constitutional amendment.' },
  { term: 'Write-In Candidate', definition: 'A candidate whose name does not appear on the official ballot, but for whom voters can manually write in a name.' },
];

const faqs = [
  {
    q: 'How do I know if I\'m registered to vote?',
    a: 'Visit vote.gov and click "Check Your Registration Status." You can also contact your state or county election office. Most states offer an online lookup tool.',
  },
  {
    q: 'What happens if I miss the registration deadline?',
    a: 'Some states offer same-day registration at polling places. Others have online registration available close to Election Day. Check your state\'s rules — many have extended deadlines for primary vs. general elections.',
  },
  {
    q: 'Can I vote if I moved recently?',
    a: 'Yes, but you may need to update your registration. If you moved within the same county, an address update may be enough. Moving to a new county or state usually requires a new registration.',
  },
  {
    q: 'What ID do I need to vote?',
    a: 'Requirements vary widely by state. Some states require a photo ID; others accept non-photo documents or none at all. Check your state\'s specific requirements on their official election website.',
  },
  {
    q: 'Can I vote by mail?',
    a: 'Most states offer mail-in or absentee voting. Some states automatically send ballots to all registered voters. Request yours early — deadlines vary.',
  },
  {
    q: 'What if I make a mistake on my ballot?',
    a: 'If you haven\'t submitted your ballot yet, ask for a new one. This is called a "spoiled ballot." Once a ballot is submitted, it generally cannot be changed.',
  },
  {
    q: 'Can I take a photo of my ballot?',
    a: 'Laws vary by state. In some states it\'s legal; in others it\'s prohibited. Check your state law before taking any photos inside or near a polling place.',
  },
  {
    q: 'What is a provisional ballot?',
    a: 'If there\'s a question about your eligibility at the polling place, you can cast a provisional ballot. Election officials verify your eligibility after Election Day before counting it.',
  },
];

const processSteps = [
  { icon: '📋', title: 'Register to Vote', desc: 'Check eligibility and register at vote.gov or your state site. Most states require registration 15–30 days before Election Day.' },
  { icon: '🔍', title: 'Research the Ballot', desc: 'Learn about candidates and ballot measures before Election Day. Look for nonpartisan voter guides from local libraries, newspapers, or civic groups.' },
  { icon: '📍', title: 'Find Your Polling Place', desc: 'Use your state\'s polling place locator to confirm where you vote. Bring any required ID.' },
  { icon: '🗳️', title: 'Cast Your Vote', desc: 'Arrive at your polling place during open hours. A poll worker will verify your registration. Cast your ballot privately.' },
  { icon: '✅', title: 'Confirm Your Vote Counted', desc: 'Many states let you track your mail-in ballot online. You can also check if your registration is active on your state\'s election website.' },
];

type Tab = 'process' | 'glossary' | 'faq';

export default function LearnPage() {
  const [activeTab, setActiveTab] = useState<Tab>('process');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [simpleMode, setSimpleMode] = useState(false);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'process', label: 'How It Works', icon: <BookOpen size={16} /> },
    { id: 'glossary', label: 'Glossary', icon: <FileText size={16} /> },
    { id: 'faq', label: 'FAQ', icon: <HelpCircle size={16} /> },
  ];

  return (
    <div className="min-h-screen page-gradient">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16" id="main-content">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Learn About Elections</h1>
          <p className="text-vm-muted">Understand the process, learn the terms, get your questions answered.</p>
        </motion.div>

        {/* Simple Mode Toggle */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setSimpleMode(!simpleMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
              simpleMode
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'border-vm bg-vm-elevated text-vm-muted hover:text-white'
            }`}
            aria-pressed={simpleMode}
            id="btn-simple-mode"
          >
            <Lightbulb size={14} aria-hidden="true" />
            {simpleMode ? 'Simplified Mode On' : 'Explain Like I\'m 12'}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-vm pb-px" role="tablist" aria-label="Learn sections">
          {tabs.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-xl transition-all relative ${
                activeTab === tab.id
                  ? 'text-indigo-300 bg-indigo-500/10'
                  : 'text-vm-muted hover:text-white'
              }`}
            >
              {tab.icon}
              {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500" />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Process Tab */}
          {activeTab === 'process' && (
            <motion.div
              key="process"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              id="panel-process"
              role="tabpanel"
              aria-labelledby="tab-process"
            >
              <div className="space-y-4">
                {processSteps.map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="vm-card p-6 flex gap-4"
                  >
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/15 flex items-center justify-center text-2xl shrink-0" aria-hidden="true">
                      {step.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-indigo-400">STEP {i + 1}</span>
                      </div>
                      <h2 className={`font-bold text-white mb-1 ${simpleMode ? 'text-xl' : 'text-lg'}`}>{step.title}</h2>
                      <p className={`text-vm-muted ${simpleMode ? 'text-base' : 'text-sm'}`}>
                        {simpleMode
                          ? step.desc.split('.')[0] + '.'   // simplified: just first sentence
                          : step.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Glossary Tab */}
          {activeTab === 'glossary' && (
            <motion.div
              key="glossary"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              id="panel-glossary"
              role="tabpanel"
              aria-labelledby="tab-glossary"
            >
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {glossary.map((item, i) => (
                  <motion.div
                    key={item.term}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="vm-card p-5"
                  >
                    <dt className="font-bold text-indigo-300 mb-1">{item.term}</dt>
                    <dd className={`text-vm-muted ${simpleMode ? 'text-base' : 'text-sm'}`}>{item.definition}</dd>
                  </motion.div>
                ))}
              </dl>
            </motion.div>
          )}

          {/* FAQ Tab */}
          {activeTab === 'faq' && (
            <motion.div
              key="faq"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              id="panel-faq"
              role="tabpanel"
              aria-labelledby="tab-faq"
            >
              <div className="space-y-3">
                {faqs.map((faq, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="vm-card overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full flex items-center justify-between p-5 text-left"
                      aria-expanded={openFaq === i}
                      id={`faq-btn-${i}`}
                      aria-controls={`faq-answer-${i}`}
                    >
                      <span className="font-medium text-white pr-4">{faq.q}</span>
                      {openFaq === i
                        ? <ChevronDown size={16} className="text-indigo-400 shrink-0" aria-hidden="true" />
                        : <ChevronRight size={16} className="text-vm-subtle shrink-0" aria-hidden="true" />}
                    </button>
                    <AnimatePresence>
                      {openFaq === i && (
                        <motion.div
                          id={`faq-answer-${i}`}
                          role="region"
                          aria-labelledby={`faq-btn-${i}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <p className={`px-5 pb-5 text-vm-muted ${simpleMode ? 'text-base' : 'text-sm'}`}>{faq.a}</p>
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
