'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, CheckCircle2, Clock, AlertTriangle, Calendar, Info } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import { generateTimeline, TimelineStep, getNextAction } from '@/lib/election/timelineEngine';
import { regionData } from '@/lib/election/regionData';
import { UserProfile, defaultProfile } from '@/lib/election/stateMachine';

const STATUS_META: Record<string, { label: string; color: string; css: string }> = {
  urgent:    { label: 'Urgent',    color: '#EF4444', css: 'status-urgent' },
  active:    { label: 'To Do',     color: '#FF6B00', css: 'status-active' },
  completed: { label: 'Done',      color: '#138808', css: 'status-completed' },
  upcoming:  { label: 'Upcoming',  color: '#9CA3AF', css: 'status-upcoming' },
  missed:    { label: 'Missed',    color: '#6B7280', css: 'status-missed' },
};

export default function TimelinePage() {
  const [profile, setProfile] = useState<UserProfile>(defaultProfile());
  const [completed, setCompleted] = useState<string[]>([]);
  const [timeline, setTimeline] = useState<TimelineStep[]>([]);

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
    const updated = Array.from(new Set([...completed, id]));
    setCompleted(updated);
    localStorage.setItem('vm_completed', JSON.stringify(updated));
  };

  const region = regionData[profile.region ?? 'DEFAULT'] ?? regionData['DEFAULT'];
  const electionDate = new Date(region.nextElectionDate);
  const daysLeft = Math.max(0, Math.round((electionDate.getTime() - Date.now()) / 86400000));
  const nextAction = getNextAction(timeline);

  const calendarUrl = (step: TimelineStep) => {
    if (!step.dueDate) return null;
    const dateStr = step.dueDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `[VoteMarg] ${step.title}`,
      dates: `${dateStr}/${dateStr}`,
      details: `${step.description}\n\nSource: voterportal.eci.gov.in`,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  return (
    <div className="min-h-screen page-gradient">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-24 pb-16" id="main-content">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl" aria-hidden="true">🇮🇳</span>
            <h1 className="text-2xl font-bold text-gray-900">Your Election Timeline</h1>
          </div>
          <p className="text-gray-500 text-sm">
            {region.name} · {region.typeOfElection} · Election on {electionDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </motion.div>

        {/* Election countdown */}
        <div className="vm-card p-5 mb-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl flex flex-col items-center justify-center shrink-0" style={{ background: 'var(--saffron-pale)' }}>
            <span className="text-lg font-black" style={{ color: 'var(--saffron)' }}>{daysLeft > 999 ? '999+' : daysLeft}</span>
            <span className="text-xs text-gray-500">days left</span>
          </div>
          <div>
            <p className="font-semibold text-gray-900">
              {region.typeOfElection} Election — {region.name}
            </p>
            <p className="text-sm text-gray-500">
              {electionDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · {region.pollHours}
            </p>
          </div>
        </div>

        {/* Next action */}
        {nextAction && (
          <div className="warning-box mb-6 flex items-start gap-3">
            <AlertTriangle size={16} style={{ color: 'var(--saffron)' }} className="shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-orange-800 text-sm">Next Step: {nextAction.title}</p>
              <p className="text-xs text-orange-700 mt-0.5">{nextAction.description.split('.')[0]}.</p>
            </div>
          </div>
        )}

        {/* ECI tip */}
        <div className="info-box mb-6 flex items-start gap-2 text-sm text-blue-700">
          <Info size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>All registration and EPIC card steps link to official ECI portals. Verify dates at <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer" className="underline font-medium">eci.gov.in</a> or call <strong>1950</strong>.</span>
        </div>

        {/* Timeline list */}
        {timeline.length === 0 ? (
          <div className="vm-card p-10 text-center text-gray-500">
            <div className="text-3xl mb-3" aria-hidden="true">🗺️</div>
            <p className="font-medium">Complete onboarding to see your personalised timeline.</p>
            <a href="/onboarding" className="btn-primary inline-flex mt-4">Go to Onboarding</a>
          </div>
        ) : (
          <ol className="relative space-y-4" aria-label="Election timeline">
            {timeline.map((step, i) => {
              const meta = STATUS_META[step.status] ?? STATUS_META.upcoming;
              const cal = calendarUrl(step);
              return (
                <motion.li
                  key={step.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className={`vm-card p-5 ${meta.css}`}
                  aria-label={`${step.title} — ${meta.label}`}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className="text-2xl shrink-0 mt-0.5" aria-hidden="true">{step.icon}</div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h2 className="font-bold text-gray-900 text-sm">{step.title}</h2>
                        <span className={`badge ${step.status === 'completed' ? 'badge-completed' : step.status === 'urgent' ? 'badge-urgent' : 'badge-info'}`}>
                          {meta.label}
                        </span>
                        {!step.isRequired && (
                          <span className="text-xs text-gray-400">Optional</span>
                        )}
                      </div>

                      <p className="text-sm text-gray-600 mb-2 leading-relaxed">{step.description}</p>

                      {step.hindiLabel && (
                        <p className="text-xs text-gray-400 mb-2">{step.hindiLabel}</p>
                      )}

                      {step.dueDate && (
                        <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                          <Clock size={11} aria-hidden="true" />
                          Due by {step.dueDate.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {step.actionUrl && (
                          <a
                            href={step.actionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary text-xs py-1.5 px-3"
                            aria-label={`${step.actionLabel} — opens ECI site`}
                            id={`timeline-action-${step.id}`}
                          >
                            {step.actionLabel}
                            <ExternalLink size={10} aria-hidden="true" />
                          </a>
                        )}
                        {cal && step.status !== 'completed' && (
                          <a
                            href={cal}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-ghost text-xs py-1.5"
                            aria-label="Add reminder to Google Calendar"
                            id={`calendar-${step.id}`}
                          >
                            <Calendar size={11} aria-hidden="true" />
                            Add Reminder
                          </a>
                        )}
                        {step.status !== 'completed' && (
                          <button
                            onClick={() => markDone(step.id)}
                            className="btn-ghost text-xs py-1.5 text-green-700 hover:bg-green-50"
                            aria-label={`Mark "${step.title}" as done`}
                            id={`mark-done-${step.id}`}
                          >
                            <CheckCircle2 size={11} aria-hidden="true" />
                            Mark Done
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
