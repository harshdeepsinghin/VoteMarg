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
  { id: 'state',        title: 'Where are you voting?',           subtitle: 'Select your state or UT' },
  { id: 'registered',   title: 'Are you on the Electoral Roll?',  subtitle: 'Check at voterportal.eci.gov.in' },
  { id: 'epic',         title: 'Do you have your EPIC Card?',     subtitle: 'EPIC = Elector\'s Photo Identity Card (Voter ID)' },
  { id: 'experience',   title: 'Is this your first election?',    subtitle: 'We\'ll tailor guidance based on experience' },
  { id: 'accessibility',title: 'Any accessibility needs?',        subtitle: 'We support simplified language and high contrast' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile());
  const [stateSearch, setStateSearch] = useState('');

  const filteredStates = INDIAN_STATES.filter(s =>
    s.name.toLowerCase().includes(stateSearch.toLowerCase())
  );

  const canAdvance = (): boolean => {
    if (step === 0) return profile.region !== null;
    if (step === 1) return profile.isRegistered !== null;
    if (step === 2) return profile.hasEpicCard !== null;
    if (step === 3) return profile.isFirstTimeVoter !== null;
    if (step === 4) return true;
    return true;
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(s => s + 1);
    } else {
      localStorage.setItem('vm_profile', JSON.stringify(profile));
      router.push('/dashboard');
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(s => s - 1);
  };

  const updateProfile = (patch: Partial<Omit<UserProfile, 'state'>>) => {
    setProfile(prev => applyUpdate(prev, patch));
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen page-gradient">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-24 pb-16" id="main-content">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-500">Step {step + 1} of {STEPS.length}</p>
            <p className="text-sm font-bold" style={{ color: 'var(--saffron)' }}>{Math.round(progress)}%</p>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          {/* Step indicators */}
          <div className="flex justify-between mt-3" role="list" aria-label="Onboarding steps">
            {STEPS.map((s, i) => (
              <div
                key={s.id}
                role="listitem"
                aria-current={i === step ? 'step' : undefined}
                className={`step-circle text-xs ${
                  i < step ? 'step-circle-done' : i === step ? 'step-circle-active' : 'step-circle-upcoming'
                }`}
                aria-label={`Step ${i + 1}: ${s.title}${i < step ? ' (completed)' : i === step ? ' (current)' : ''}`}
              >
                {i < step ? <CheckCircle size={14} aria-hidden="true" /> : i + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.2 }}
            className="vm-card p-8"
          >
            <div className="mb-6">
              <div className="text-3xl mb-3" aria-hidden="true">
                {['🗺️', '📋', '🪪', '🗳️', '♿'][step]}
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">{STEPS[step].title}</h1>
              <p className="text-gray-500 text-sm">{STEPS[step].subtitle}</p>
            </div>

            {/* Step 0: State picker */}
            {step === 0 && (
              <div>
                <div className="relative mb-3">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                  <input
                    type="text"
                    className="vm-input pl-9"
                    placeholder="Search your state..."
                    value={stateSearch}
                    onChange={e => setStateSearch(e.target.value)}
                    aria-label="Search for your state"
                    id="state-search"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1" role="radiogroup" aria-label="Select your state">
                  {filteredStates.map(s => (
                    <button
                      key={s.code}
                      id={`state-${s.code}`}
                      role="radio"
                      aria-checked={profile.region === s.code}
                      onClick={() => updateProfile({ region: s.code, constituencyType: s.type })}
                      className={`chip text-sm ${profile.region === s.code ? 'chip-selected' : ''}`}
                    >
                      <div className="font-medium">{s.name}</div>
                      <div className="text-xs mt-0.5 opacity-70">{s.type} · {s.seats} seats</div>
                    </button>
                  ))}
                </div>
                {profile.region && (
                  <div className="mt-3 success-box flex items-center gap-2 text-sm text-green-800">
                    <CheckCircle size={14} aria-hidden="true" />
                    <span>{regionData[profile.region].name} selected · Next election: {new Date(regionData[profile.region].nextElectionDate).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</span>
                  </div>
                )}
              </div>
            )}

            {/* Step 1: Electoral Roll */}
            {step === 1 && (
              <div className="space-y-3" role="radiogroup" aria-label="Electoral roll registration status">
                {[
                  { value: true,  id: 'reg-true',  icon: '✅', label: 'Yes, my name is on the electoral roll', desc: 'I\'ve verified at voterportal.eci.gov.in' },
                  { value: false, id: 'reg-false', icon: '❌', label: 'No, I\'m not registered yet',            desc: 'I need to submit Form 6' },
                  { value: null,  id: 'reg-unsure', icon: '❓', label: 'I\'m not sure',                         desc: 'I\'ll help you check' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    id={opt.id}
                    role="radio"
                    aria-checked={profile.isRegistered === opt.value}
                    onClick={() => updateProfile({ isRegistered: opt.value as boolean | null })}
                    className={`chip w-full flex items-start gap-3 ${profile.isRegistered === opt.value ? 'chip-selected' : ''}`}
                  >
                    <span className="text-xl shrink-0" aria-hidden="true">{opt.icon}</span>
                    <div>
                      <div className="font-medium">{opt.label}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{opt.desc}</div>
                    </div>
                  </button>
                ))}
                <div className="info-box text-xs text-blue-700 mt-2">
                  💡 Check your name on the electoral roll at <a href="https://voterportal.eci.gov.in" target="_blank" rel="noopener noreferrer" className="underline font-medium">voterportal.eci.gov.in</a>
                </div>
              </div>
            )}

            {/* Step 2: EPIC Card */}
            {step === 2 && (
              <div className="space-y-3" role="radiogroup" aria-label="EPIC card status">
                {[
                  { value: true,  id: 'epic-yes', icon: '🪪', label: 'Yes, I have my EPIC card (Voter ID)', desc: 'The card issued by ECI' },
                  { value: false, id: 'epic-no',  icon: '📬', label: 'No, I don\'t have it yet',            desc: 'Apply at voterportal.eci.gov.in' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    id={opt.id}
                    role="radio"
                    aria-checked={profile.hasEpicCard === opt.value}
                    onClick={() => updateProfile({ hasEpicCard: opt.value })}
                    className={`chip w-full flex items-start gap-3 ${profile.hasEpicCard === opt.value ? 'chip-selected' : ''}`}
                  >
                    <span className="text-xl shrink-0" aria-hidden="true">{opt.icon}</span>
                    <div>
                      <div className="font-medium">{opt.label}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{opt.desc}</div>
                    </div>
                  </button>
                ))}
                <div className="info-box text-xs text-blue-700 mt-2">
                  💡 If you don't have your EPIC card, ECI accepts 12 alternative documents on Election Day including Aadhaar, PAN, Passport, and Driving Licence.
                </div>
              </div>
            )}

            {/* Step 3: First time voter */}
            {step === 3 && (
              <div className="space-y-3" role="radiogroup" aria-label="Voter experience">
                {[
                  { value: true,  id: 'exp-first', icon: '🌱', label: 'Yes, first time voter!', desc: 'I\'ve never voted before — give me extra guidance' },
                  { value: false, id: 'exp-exp',   icon: '🗳️', label: 'No, I\'ve voted before', desc: 'I know the process but want a quick checklist' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    id={opt.id}
                    role="radio"
                    aria-checked={profile.isFirstTimeVoter === opt.value}
                    onClick={() => updateProfile({ isFirstTimeVoter: opt.value })}
                    className={`chip w-full flex items-start gap-3 ${profile.isFirstTimeVoter === opt.value ? 'chip-selected' : ''}`}
                  >
                    <span className="text-xl shrink-0" aria-hidden="true">{opt.icon}</span>
                    <div>
                      <div className="font-medium">{opt.label}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{opt.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 4: Accessibility */}
            {step === 4 && (
              <div className="space-y-3" role="radiogroup" aria-label="Accessibility preference">
                {[
                  { value: 'standard',      id: 'a11y-standard', icon: '👤', label: 'Standard mode',        desc: 'Default layout and font size' },
                  { value: 'simplified',    id: 'a11y-simple',   icon: '📖', label: 'Simplified language',  desc: 'Larger text, simpler explanations' },
                  { value: 'high-contrast', id: 'a11y-contrast', icon: '👁️', label: 'High contrast',         desc: 'Stronger colours for better visibility' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    id={opt.id}
                    role="radio"
                    aria-checked={profile.accessibilityMode === opt.value}
                    onClick={() => updateProfile({ accessibilityMode: opt.value as UserProfile['accessibilityMode'] })}
                    className={`chip w-full flex items-start gap-3 ${profile.accessibilityMode === opt.value ? 'chip-selected' : ''}`}
                  >
                    <span className="text-xl shrink-0" aria-hidden="true">{opt.icon}</span>
                    <div>
                      <div className="font-medium">{opt.label}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{opt.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <button
            onClick={handleBack}
            disabled={step === 0}
            className="btn-ghost disabled:opacity-30"
            aria-label="Go to previous step"
            id="btn-back"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Back
          </button>
          <button
            onClick={handleNext}
            disabled={!canAdvance()}
            className="btn-primary disabled:opacity-40"
            aria-label={step === STEPS.length - 1 ? 'Finish and view dashboard' : 'Go to next step'}
            id="btn-next"
          >
            {step === STEPS.length - 1 ? 'View My Roadmap' : 'Next'}
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </main>
    </div>
  );
}
