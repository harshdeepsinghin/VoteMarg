'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  ChevronRight, AlertTriangle, CheckCircle2, Clock, ArrowRight,
  ExternalLink, Star, Target, Info
} from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import { UserProfile, defaultProfile, stateLabel, statePriority } from '@/lib/election/stateMachine';
import { generateTimeline, getNextAction, getDaysUntilElection, TimelineStep } from '@/lib/election/timelineEngine';
import { regionData } from '@/lib/election/regionData';

export default function DashboardPage() {
  const [profile, setProfile] = useState<UserProfile>(defaultProfile());
  const [timeline, setTimeline] = useState<TimelineStep[]>([]);
  const [nextAction, setNextAction] = useState<TimelineStep | null>(null);
  const [daysUntilElection, setDaysUntilElection] = useState<number>(0);
  const [simplified, setSimplified] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('vm_profile');
    if (stored) {
      const p: UserProfile = JSON.parse(stored);
      setProfile(p);
      if (p.accessibility === 'simplified') setSimplified(true);
      if (p.accessibility === 'high_contrast') setHighContrast(true);
    }
    const storedCompleted = localStorage.getItem('vm_completed');
    if (storedCompleted) setCompletedSteps(JSON.parse(storedCompleted));
  }, []);

  useEffect(() => {
    if (profile.region) {
      const steps = generateTimeline({
        regionCode: profile.region ?? 'DEFAULT',
        isRegistered: profile.isRegistered ?? false,
        isFirstTimeVoter: profile.isFirstTimeVoter ?? true,
        completedStepIds: completedSteps,
      });
      setTimeline(steps);
      setNextAction(getNextAction(steps));
      setDaysUntilElection(getDaysUntilElection(profile.region ?? 'DEFAULT'));
    }
  }, [profile, completedSteps]);

  const markComplete = (stepId: string) => {
    const updated = [...new Set([...completedSteps, stepId])];
    setCompletedSteps(updated);
    localStorage.setItem('vm_completed', JSON.stringify(updated));
  };

  const region = regionData[profile.region ?? 'DEFAULT'] ?? regionData['DEFAULT'];
  const priority = statePriority(profile.state);

  const priorityColor = {
    urgent: 'text-red-400',
    high: 'text-orange-400',
    medium: 'text-amber-400',
    low: 'text-emerald-400',
  }[priority];

  const completionRate = timeline.length > 0
    ? Math.round((timeline.filter(s => s.status === 'completed').length / timeline.length) * 100)
    : 0;

  return (
    <div className={`min-h-screen page-gradient ${highContrast ? 'high-contrast' : ''} ${simplified ? 'simplified' : ''}`}>
      <Navbar
        simplified={simplified}
        onToggleSimplified={() => setSimplified(s => !s)}
        onToggleContrast={() => setHighContrast(s => !s)}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16" id="main-content">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className={`badge ${priority === 'urgent' ? 'badge-urgent' : priority === 'high' ? 'badge-high' : 'badge-medium'}`}>
              {priority === 'urgent' && <AlertTriangle size={10} aria-hidden="true" />}
              {stateLabel(profile.state)}
            </span>
            {profile.region && (
              <span className="badge badge-completed">
                {region.name}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Your Election Roadmap
          </h1>
          <p className="text-vm-muted text-lg">
            {profile.isFirstTimeVoter
              ? "Welcome to your first election! Here's everything you need to know."
              : "Here's your personalized guide to the upcoming election."}
          </p>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          {[
            { label: 'Days to Election', value: daysUntilElection, icon: Clock, color: 'text-indigo-400' },
            { label: 'Steps Complete', value: `${completionRate}%`, icon: CheckCircle2, color: 'text-emerald-400' },
            { label: 'Actions Pending', value: timeline.filter(s => s.status !== 'completed').length, icon: Target, color: 'text-amber-400' },
            { label: 'Urgent', value: timeline.filter(s => s.status === 'urgent').length, icon: AlertTriangle, color: 'text-red-400' },
          ].map((stat, i) => (
            <div key={i} className="vm-card p-4">
              <div className="flex items-center gap-2 mb-1">
                <stat.icon size={14} className={stat.color} aria-hidden="true" />
                <span className="text-xs text-vm-subtle">{stat.label}</span>
              </div>
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            </div>
          ))}
        </motion.div>

        {/* Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="vm-card p-6 mb-6"
          aria-label={`Overall progress: ${completionRate}% complete`}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="font-semibold text-white">Overall Progress</span>
            <span className="text-vm-muted text-sm">{completionRate}%</span>
          </div>
          <div className="progress-track">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${completionRate}%` }}
              transition={{ duration: 0.8, delay: 0.5 }}
              role="progressbar"
              aria-valuenow={completionRate}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </motion.div>

        {/* Next Action Banner */}
        {nextAction && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="vm-card p-6 mb-8 border-indigo-500/30 glow-primary relative overflow-hidden"
            aria-label="Your next recommended action"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent pointer-events-none" aria-hidden="true" />
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-2xl shrink-0" aria-hidden="true">
                {nextAction.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Star size={12} className="text-amber-400" aria-hidden="true" />
                  <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Next Action</span>
                </div>
                <h2 className="text-xl font-bold text-white mb-1">{nextAction.title}</h2>
                <p className="text-vm-muted text-sm mb-4">{nextAction.description}</p>
                <div className="flex flex-wrap gap-3">
                  {nextAction.actionUrl && (
                    <a
                      href={nextAction.actionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary text-sm"
                      id="btn-next-action"
                      aria-label={`${nextAction.actionLabel} — opens in new tab`}
                    >
                      {nextAction.actionLabel}
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  )}
                  <button
                    onClick={() => markComplete(nextAction.id)}
                    className="btn-secondary text-sm"
                    id="btn-mark-done"
                    aria-label={`Mark "${nextAction.title}" as complete`}
                  >
                    <CheckCircle2 size={14} aria-hidden="true" />
                    Mark Done
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Steps List */}
          <div className="lg:col-span-2">
            <h2 className="text-lg font-bold text-white mb-4" id="steps-heading">Your Election Steps</h2>
            <div className="space-y-3" role="list" aria-labelledby="steps-heading">
              {timeline.map((step, i) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * i }}
                  className={`vm-card p-5 ${step.status === 'completed' ? 'opacity-60' : ''}`}
                  role="listitem"
                  aria-label={`${step.title} — status: ${step.status}`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                      step.status === 'completed' ? 'bg-emerald-500/20' :
                      step.status === 'urgent' ? 'bg-red-500/20' :
                      step.status === 'active' ? 'bg-indigo-500/20' : 'bg-vm-elevated'
                    }`} aria-hidden="true">
                      {step.status === 'completed' ? '✅' : step.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-semibold text-white">{step.title}</span>
                        <span className={`badge ${
                          step.status === 'urgent' ? 'badge-urgent' :
                          step.status === 'active' ? 'badge-medium' :
                          step.status === 'completed' ? 'badge-completed' :
                          step.status === 'missed' ? 'badge-urgent' : 'badge-low'
                        }`}>
                          {step.status}
                        </span>
                        {step.isRequired && (
                          <span className="text-xs text-vm-subtle">Required</span>
                        )}
                      </div>
                      <p className="text-sm text-vm-muted">{step.description}</p>
                      {step.dueDate && step.status !== 'completed' && (
                        <p className="text-xs text-vm-subtle mt-1">
                          Due: {step.dueDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>
                      )}
                      {step.actionUrl && step.status !== 'completed' && (
                        <div className="flex gap-2 mt-3">
                          <a
                            href={step.actionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                            aria-label={`${step.actionLabel} — opens in new tab`}
                          >
                            {step.actionLabel} <ExternalLink size={10} aria-hidden="true" />
                          </a>
                          <span className="text-vm-subtle text-xs">·</span>
                          <button
                            onClick={() => markComplete(step.id)}
                            className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                            aria-label={`Mark "${step.title}" as done`}
                          >
                            <CheckCircle2 size={10} aria-hidden="true" />
                            Mark done
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Quick Links */}
            <div className="vm-card p-5">
              <h2 className="font-bold text-white mb-3 text-sm uppercase tracking-wider">Official Resources</h2>
              <div className="space-y-2">
                {[
                  { label: 'Registration', url: region.registrationUrl },
                  { label: 'Sample Ballot', url: region.sampleBallotUrl },
                  { label: 'Find Polling Place', url: region.pollingLocatorUrl },
                  { label: 'Official Election Site', url: region.officialElectionUrl },
                ].map(link => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl bg-vm-elevated hover:bg-vm-card transition-colors text-sm text-vm-muted hover:text-white group"
                    aria-label={`${link.label} — opens official site in new tab`}
                  >
                    {link.label}
                    <ExternalLink size={12} className="group-hover:text-indigo-400 transition-colors" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            {/* AI Assistant CTA */}
            <Link href="/assistant" className="vm-card p-5 block hover:border-indigo-500/30 transition-colors group" id="cta-assistant">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center" aria-hidden="true">
                  <span>🤖</span>
                </div>
                <span className="font-semibold text-white text-sm">Ask the Assistant</span>
                <ChevronRight size={14} className="text-vm-subtle group-hover:text-indigo-400 transition-colors ml-auto" aria-hidden="true" />
              </div>
              <p className="text-xs text-vm-muted">Get personalized answers to your election questions — powered by Gemini AI.</p>
            </Link>

            {/* Disclaimer */}
            <div className="vm-card p-4 border-amber-500/20">
              <div className="flex gap-2">
                <Info size={14} className="text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs text-vm-muted">
                  VoteMarg provides civic education, not legal advice. Always verify deadlines and requirements at your official state election website.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
