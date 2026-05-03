'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, AlertTriangle, ExternalLink, MapPin, Calendar } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import { UserProfile, defaultProfile, stateLabel, stateDescription } from '@/lib/election/stateMachine';
import { generateTimeline, getNextAction, TimelineStep } from '@/lib/election/timelineEngine';
import { regionData } from '@/lib/election/regionData';

export default function DashboardPage() {
  const [profile, setProfile] = useState<UserProfile>(defaultProfile());
  const [timeline, setTimeline] = useState<TimelineStep[]>([]);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('vm_profile');
    if (stored) setProfile(JSON.parse(stored));
    const storedCompleted = localStorage.getItem('vm_completed');
    if (storedCompleted) setCompletedSteps(JSON.parse(storedCompleted));
  }, []);

  useEffect(() => {
    if (profile.region) {
      const steps = generateTimeline({
        regionCode: profile.region,
        isRegistered: profile.isRegistered ?? false,
        isFirstTimeVoter: profile.isFirstTimeVoter ?? true,
        hasEpicCard: profile.hasEpicCard ?? false,
        completedStepIds: completedSteps,
      });
      setTimeline(steps);
    }
  }, [profile, completedSteps]);

  const markComplete = (stepId: string) => {
    const updated = Array.from(new Set([...completedSteps, stepId]));
    setCompletedSteps(updated);
    localStorage.setItem('vm_completed', JSON.stringify(updated));
  };

  const region = regionData[profile.region ?? 'DEFAULT'] ?? regionData['DEFAULT'];
  const nextAction = getNextAction(timeline);
  const completedCount = timeline.filter(s => s.status === 'completed').length;
  const progressPct = timeline.length > 0 ? Math.round((completedCount / timeline.length) * 100) : 0;
  const daysLeft = Math.max(0, Math.round((new Date(region.nextElectionDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  const statusStyle: Record<string, string> = {
    urgent: 'status-urgent',
    active: 'status-active',
    completed: 'status-completed',
    upcoming: 'status-upcoming',
    missed: 'status-missed',
  };

  return (
    <div className="min-h-screen page-gradient">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16" id="main-content">

        {/* Welcome header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl" aria-hidden="true">🇮🇳</span>
                <h1 className="text-2xl font-bold text-gray-900">Your Voter Dashboard</h1>
              </div>
              <p className="text-gray-500">
                {region.name} · {region.typeOfElection} · {stateLabel(profile.state)}
              </p>
              <p className="text-sm text-gray-500 mt-1">{stateDescription(profile.state)}</p>
            </div>
            <Link href="/onboarding" className="btn-ghost text-sm shrink-0" id="btn-edit-profile">
              Edit Profile
            </Link>
          </div>
        </motion.div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8" role="list" aria-label="Voter status summary">
          {[
            { label: 'Days to Election', value: daysLeft > 1000 ? '999+' : daysLeft.toString(), icon: '📅', color: daysLeft < 30 ? 'text-red-600' : 'text-gray-900' },
            { label: 'Steps Done', value: `${completedCount}/${timeline.length}`, icon: '✅', color: 'text-green-700' },
            { label: 'Progress', value: `${progressPct}%`, icon: '📊', color: 'text-gray-900' },
            { label: 'Constituency', value: region.typeOfElection === 'Lok Sabha' ? 'Lok Sabha' : 'Vidhan Sabha', icon: '🏛️', color: 'text-gray-900' },
          ].map((stat, i) => (
            <div key={i} className="vm-card p-4 text-center" role="listitem">
              <div className="text-xl mb-1" aria-hidden="true">{stat.icon}</div>
              <div className={`text-xl font-black ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="vm-card p-5 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-700">Overall Journey Progress</span>
            <span className="text-sm font-bold" style={{ color: 'var(--saffron)' }}>{progressPct}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100} />
          </div>
        </div>

        {/* Next Action banner */}
        {nextAction && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="vm-card p-5 mb-6 border-l-4" style={{ borderLeftColor: nextAction.status === 'urgent' ? '#EF4444' : 'var(--saffron)' }}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="text-2xl shrink-0" aria-hidden="true">{nextAction.icon}</span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-xs font-bold text-gray-500 uppercase">Next Step</span>
                    {nextAction.status === 'urgent' && (
                      <span className="badge badge-urgent">
                        <AlertTriangle size={10} aria-hidden="true" /> Urgent
                      </span>
                    )}
                  </div>
                  <h2 className="font-bold text-gray-900">{nextAction.title}</h2>
                  <p className="text-sm text-gray-600 mt-1">{nextAction.description}</p>
                  {nextAction.hindiLabel && <p className="text-xs text-gray-400 mt-1">{nextAction.hindiLabel}</p>}
                </div>
              </div>
              {nextAction.actionUrl && (
                <a
                  href={nextAction.actionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-sm shrink-0"
                  aria-label={`${nextAction.actionLabel} — opens in new tab`}
                >
                  {nextAction.actionLabel}
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              )}
            </div>
          </motion.div>
        )}

        {/* Quick Links */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8" role="list" aria-label="Quick links">
          {[
            { icon: '🗳️', label: 'voter portal', title: 'Voter Portal', url: 'https://voterportal.eci.gov.in', id: 'quick-voter-portal' },
            { icon: '📍', label: 'Booth Locator', title: 'Find My Booth', url: region.pollingLocatorUrl, id: 'quick-booth' },
            { icon: '📊', label: 'Results', title: 'Election Results', url: 'https://results.eci.gov.in', id: 'quick-results' },
            { icon: '📋', label: 'Form 6', title: 'Register (Form 6)', url: region.registrationUrl, id: 'quick-form6' },
            { icon: '🪪', label: 'EPIC Card', title: 'Apply EPIC Card', url: region.idInfoUrl, id: 'quick-epic' },
            { icon: '📞', label: '1950', title: 'ECI Helpline 1950', url: 'tel:1950', id: 'quick-helpline' },
          ].map(link => (
            <a
              key={link.id}
              id={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              role="listitem"
              className="vm-card p-4 flex items-center gap-3 hover:border-orange-300 transition-all group"
            >
              <span className="text-xl" aria-hidden="true">{link.icon}</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-orange-600">{link.title}</span>
              <ExternalLink size={12} className="ml-auto text-gray-300 group-hover:text-orange-400" aria-hidden="true" />
            </a>
          ))}
        </div>

        {/* Timeline steps */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Your Voter Checklist</h2>
          <Link href="/timeline" className="text-sm font-medium flex items-center gap-1" style={{ color: 'var(--saffron)' }}>
            Full Timeline <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-3" role="list" aria-label="Voter checklist steps">
          {timeline.slice(0, 5).map((step, i) => (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className={`vm-card p-4 ${statusStyle[step.status] ?? ''}`}
              role="listitem"
            >
              <div className="flex items-start gap-3">
                <span className="text-xl shrink-0 mt-0.5" aria-hidden="true">{step.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-gray-900 text-sm">{step.title}</h3>
                    {step.status === 'urgent' && <span className="badge badge-urgent">Urgent</span>}
                    {step.status === 'completed' && <span className="badge badge-completed">Done</span>}
                  </div>
                  {step.dueDate && (
                    <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                      <Clock size={10} aria-hidden="true" />
                      {step.dueDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  )}
                </div>
                {step.status !== 'completed' && (
                  <button
                    onClick={() => markComplete(step.id)}
                    className="shrink-0 p-1.5 rounded-lg hover:bg-green-50 text-gray-400 hover:text-green-600 transition-all"
                    aria-label={`Mark "${step.title}" as complete`}
                  >
                    <CheckCircle2 size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {timeline.length > 5 && (
          <Link href="/timeline" className="flex items-center justify-center gap-2 mt-4 py-3 btn-ghost w-full" style={{ color: 'var(--saffron)' }}>
            View all {timeline.length} steps <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
      </main>
    </div>
  );
}
