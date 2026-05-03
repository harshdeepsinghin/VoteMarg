'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ChevronRight, ChevronLeft, MapPin, CheckCircle, Zap, Globe, Eye } from 'lucide-react';
import { US_STATES } from '@/lib/election/regionData';
import { applyUpdate, defaultProfile, UserProfile } from '@/lib/election/stateMachine';

const STEPS = [
  { id: 'location', title: 'Where are you voting?', subtitle: 'We\'ll show deadlines and rules specific to your state.' },
  { id: 'registration', title: 'Are you registered to vote?', subtitle: 'This shapes your personalized roadmap.' },
  { id: 'experience', title: 'Have you voted before?', subtitle: 'First-timers get extra guidance and explanations.' },
  { id: 'mode', title: 'How do you want to learn?', subtitle: 'Pick what feels right — you can change this anytime.' },
  { id: 'accessibility', title: 'Any accessibility preferences?', subtitle: 'We\'ll tailor the experience to your needs.' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile());
  const [stateSearch, setStateSearch] = useState('');
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');

  const filteredStates = US_STATES.filter(s =>
    s.name.toLowerCase().includes(stateSearch.toLowerCase()) ||
    s.code.toLowerCase().includes(stateSearch.toLowerCase())
  );

  const progress = ((step) / STEPS.length) * 100;

  const next = useCallback(() => {
    if (step < STEPS.length - 1) {
      setDirection('forward');
      setStep(s => s + 1);
    } else {
      // Save to localStorage and redirect
      localStorage.setItem('vm_profile', JSON.stringify(profile));
      router.push('/dashboard');
    }
  }, [step, profile, router]);

  const back = () => {
    if (step > 0) {
      setDirection('back');
      setStep(s => s - 1);
    }
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => applyUpdate(prev, updates));
  };

  const variants = {
    enter: (dir: string) => ({ x: dir === 'forward' ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: string) => ({ x: dir === 'forward' ? -60 : 60, opacity: 0 }),
  };

  const canContinue = () => {
    switch (STEPS[step].id) {
      case 'location': return !!profile.region;
      case 'registration': return profile.isRegistered !== null;
      case 'experience': return profile.isFirstTimeVoter !== null;
      default: return true;
    }
  };

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Enter' && canContinue()) next();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [step, profile, next]);

  return (
    <div className="min-h-screen hero-gradient flex flex-col items-center justify-center px-4 py-12">
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex items-center gap-2"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center">
          <span className="text-white font-bold text-lg">V</span>
        </div>
        <span className="text-2xl font-bold text-white">Vote<span className="text-indigo-400">Marg</span></span>
      </motion.div>

      {/* Progress bar */}
      <div className="w-full max-w-lg mb-8">
        <div className="flex justify-between text-xs text-vm-subtle mb-2">
          <span>Step {step + 1} of {STEPS.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="progress-track">
          <motion.div
            className="progress-fill"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      {/* Card */}
      <div className="w-full max-w-lg">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="vm-card p-8"
          >
            {/* Step Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-white mb-2">{STEPS[step].title}</h1>
              <p className="text-vm-muted">{STEPS[step].subtitle}</p>
            </div>

            {/* Step Content */}
            {STEPS[step].id === 'location' && (
              <div>
                <input
                  id="state-search"
                  type="text"
                  placeholder="Search your state..."
                  value={stateSearch}
                  onChange={e => setStateSearch(e.target.value)}
                  className="vm-input mb-3"
                  aria-label="Search for your state"
                  autoFocus
                />
                <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                  {filteredStates.map(state => (
                    <button
                      key={state.code}
                      id={`state-${state.code}`}
                      onClick={() => updateProfile({ region: state.code })}
                      className={`flex items-center gap-2 p-3 rounded-xl text-left transition-all text-sm font-medium border ${
                        profile.region === state.code
                          ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                          : 'border-vm bg-vm-elevated text-vm-muted hover:bg-vm-card hover:text-white hover:border-vm-strong'
                      }`}
                      aria-pressed={profile.region === state.code}
                    >
                      <MapPin size={12} className="shrink-0" aria-hidden="true" />
                      {state.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {STEPS[step].id === 'registration' && (
              <div className="space-y-3">
                {[
                  { value: true, label: 'Yes, I\'m registered', icon: '✅', desc: 'Great! We\'ll show your voting prep steps.' },
                  { value: false, label: 'No, not yet', icon: '📋', desc: 'No worries — we\'ll walk you through registration first.' },
                  { value: null, label: 'Not sure', icon: '🤔', desc: 'We\'ll help you check your registration status.' },
                ].map(option => (
                  <button
                    key={String(option.value)}
                    id={`reg-${option.value}`}
                    onClick={() => updateProfile({ isRegistered: option.value })}
                    className={`w-full flex items-start gap-4 p-4 rounded-xl text-left transition-all border ${
                      profile.isRegistered === option.value
                        ? 'bg-indigo-500/20 border-indigo-500/50'
                        : 'border-vm bg-vm-elevated hover:bg-vm-card hover:border-vm-strong'
                    }`}
                    aria-pressed={profile.isRegistered === option.value}
                  >
                    <span className="text-2xl" aria-hidden="true">{option.icon}</span>
                    <div>
                      <div className="font-semibold text-white">{option.label}</div>
                      <div className="text-sm text-vm-muted">{option.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {STEPS[step].id === 'experience' && (
              <div className="space-y-3">
                {[
                  { value: true, label: 'First-time voter', icon: '🌟', desc: 'We\'ll explain everything from the beginning.' },
                  { value: false, label: 'I\'ve voted before', icon: '🗳️', desc: 'We\'ll skip the basics and get you vote-ready fast.' },
                ].map(option => (
                  <button
                    key={String(option.value)}
                    id={`exp-${option.value}`}
                    onClick={() => updateProfile({ isFirstTimeVoter: option.value })}
                    className={`w-full flex items-start gap-4 p-4 rounded-xl text-left transition-all border ${
                      profile.isFirstTimeVoter === option.value
                        ? 'bg-indigo-500/20 border-indigo-500/50'
                        : 'border-vm bg-vm-elevated hover:bg-vm-card hover:border-vm-strong'
                    }`}
                    aria-pressed={profile.isFirstTimeVoter === option.value}
                  >
                    <span className="text-2xl" aria-hidden="true">{option.icon}</span>
                    <div>
                      <div className="font-semibold text-white">{option.label}</div>
                      <div className="text-sm text-vm-muted">{option.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {STEPS[step].id === 'mode' && (
              <div className="space-y-3">
                {[
                  { value: 'simple', label: 'Simple guide', icon: <Zap size={20} />, desc: 'Short, clear steps. No jargon. Great for a quick overview.' },
                  { value: 'detailed', label: 'Full details', icon: <CheckCircle size={20} />, desc: 'Complete information with all context and explanations.' },
                ].map(option => (
                  <button
                    key={option.value}
                    id={`mode-${option.value}`}
                    onClick={() => updateProfile({ mode: option.value as 'simple' | 'detailed' })}
                    className={`w-full flex items-start gap-4 p-4 rounded-xl text-left transition-all border ${
                      profile.mode === option.value
                        ? 'bg-indigo-500/20 border-indigo-500/50'
                        : 'border-vm bg-vm-elevated hover:bg-vm-card hover:border-vm-strong'
                    }`}
                    aria-pressed={profile.mode === option.value}
                  >
                    <span className="text-indigo-400" aria-hidden="true">{option.icon}</span>
                    <div>
                      <div className="font-semibold text-white">{option.label}</div>
                      <div className="text-sm text-vm-muted">{option.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {STEPS[step].id === 'accessibility' && (
              <div className="space-y-3">
                {[
                  { value: 'standard', label: 'Standard mode', icon: <Globe size={20} />, desc: 'Default experience.' },
                  { value: 'high_contrast', label: 'High contrast', icon: <Eye size={20} />, desc: 'Better visibility for low-vision users.' },
                  { value: 'simplified', label: 'Simplified mode', icon: <Zap size={20} />, desc: 'Larger text, icons with labels, reduced clutter.' },
                ].map(option => (
                  <button
                    key={option.value}
                    id={`a11y-${option.value}`}
                    onClick={() => updateProfile({ accessibility: option.value as 'standard' | 'high_contrast' | 'simplified' })}
                    className={`w-full flex items-start gap-4 p-4 rounded-xl text-left transition-all border ${
                      profile.accessibility === option.value
                        ? 'bg-indigo-500/20 border-indigo-500/50'
                        : 'border-vm bg-vm-elevated hover:bg-vm-card hover:border-vm-strong'
                    }`}
                    aria-pressed={profile.accessibility === option.value}
                  >
                    <span className="text-indigo-400" aria-hidden="true">{option.icon}</span>
                    <div>
                      <div className="font-semibold text-white">{option.label}</div>
                      <div className="text-sm text-vm-muted">{option.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between items-center mt-8">
              <button
                onClick={back}
                disabled={step === 0}
                className="btn-secondary flex items-center gap-2 disabled:opacity-30"
                aria-label="Go back to previous step"
                id="btn-back"
              >
                <ChevronLeft size={16} aria-hidden="true" />
                Back
              </button>

              <button
                onClick={next}
                disabled={!canContinue()}
                className="btn-primary flex items-center gap-2"
                aria-label={step === STEPS.length - 1 ? 'Complete setup and view dashboard' : 'Continue to next step'}
                id="btn-next"
              >
                {step === STEPS.length - 1 ? 'Get My Roadmap' : 'Continue'}
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
