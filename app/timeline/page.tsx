'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle2, AlertTriangle, Calendar, ExternalLink } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import { UserProfile, defaultProfile } from '@/lib/election/stateMachine';
import { generateTimeline, TimelineStep } from '@/lib/election/timelineEngine';
import { regionData } from '@/lib/election/regionData';

export default function TimelinePage() {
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
        completedStepIds: completedSteps,
      });
      setTimeline(steps);
    }
  }, [profile, completedSteps]);

  const region = regionData[profile.region ?? 'DEFAULT'] ?? regionData['DEFAULT'];

  const markComplete = (stepId: string) => {
    const updated = [...new Set([...completedSteps, stepId])];
    setCompletedSteps(updated);
    localStorage.setItem('vm_completed', JSON.stringify(updated));
  };

  const addToCalendar = (step: TimelineStep) => {
    if (!step.dueDate) return;
    const title = encodeURIComponent(`VoteMarg: ${step.title}`);
    const details = encodeURIComponent(step.description);
    const d = step.dueDate;
    const date = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${date}/${date}`;
    window.open(url, '_blank', 'noopener noreferrer');
  };

  const statusColor = {
    completed: 'border-emerald-500/40 bg-emerald-500/5',
    urgent: 'border-red-500/40 bg-red-500/5',
    active: 'border-indigo-500/40 bg-indigo-500/5',
    upcoming: 'border-vm bg-vm-card',
    missed: 'border-vm bg-vm-card opacity-50',
  };

  const dotColor = {
    completed: 'bg-emerald-500',
    urgent: 'bg-red-500 animate-pulse',
    active: 'bg-indigo-500',
    upcoming: 'bg-vm-subtle',
    missed: 'bg-vm-subtle',
  };

  return (
    <div className="min-h-screen page-gradient">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-24 pb-16" id="main-content">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Election Timeline</h1>
          <p className="text-vm-muted">
            Your personalized deadlines for {region.name} — Election Day:{' '}
            <strong className="text-white">{new Date(region.nextElectionDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
          </p>
        </motion.div>

        {/* Timeline */}
        <div className="relative" role="list" aria-label="Election timeline steps">
          {/* Vertical line */}
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500/50 via-indigo-500/20 to-transparent" aria-hidden="true" />

          <div className="space-y-4">
            {timeline.map((step, i) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="relative pl-14"
                role="listitem"
                aria-label={`${step.title}, status: ${step.status}${step.dueDate ? `, due ${step.dueDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}` : ''}`}
              >
                {/* Dot */}
                <div className={`absolute left-3.5 top-5 w-3 h-3 rounded-full ${dotColor[step.status]} ring-2 ring-offset-2 ring-offset-vm-bg ring-opacity-50 ${
                  step.status === 'completed' ? 'ring-emerald-500' : step.status === 'urgent' ? 'ring-red-500' : 'ring-indigo-500'
                }`} aria-hidden="true" />

                <div className={`vm-card p-5 border ${statusColor[step.status] ?? 'border-vm'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      <span className="text-2xl" aria-hidden="true">{step.icon}</span>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h2 className="font-semibold text-white">{step.title}</h2>
                          {step.status === 'urgent' && (
                            <span className="badge badge-urgent">
                              <AlertTriangle size={10} aria-hidden="true" />
                              Urgent
                            </span>
                          )}
                          {step.status === 'completed' && (
                            <span className="badge badge-completed">
                              <CheckCircle2 size={10} aria-hidden="true" />
                              Done
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-vm-muted">{step.description}</p>
                        {step.dueDate && (
                          <div className="flex items-center gap-1 mt-2 text-xs text-vm-subtle">
                            <Clock size={10} aria-hidden="true" />
                            {step.dueDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {step.status !== 'completed' && step.status !== 'missed' && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {step.actionUrl && (
                        <a
                          href={step.actionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary text-xs py-2 px-4"
                          aria-label={`${step.actionLabel} — opens in new tab`}
                        >
                          {step.actionLabel}
                          <ExternalLink size={12} aria-hidden="true" />
                        </a>
                      )}
                      {step.dueDate && (
                        <button
                          onClick={() => addToCalendar(step)}
                          className="btn-secondary text-xs py-2 px-4 flex items-center gap-1"
                          aria-label={`Add "${step.title}" to Google Calendar`}
                        >
                          <Calendar size={12} aria-hidden="true" />
                          Add Reminder
                        </button>
                      )}
                      <button
                        onClick={() => markComplete(step.id)}
                        className="btn-ghost text-xs py-2 px-4 flex items-center gap-1 text-emerald-400"
                        aria-label={`Mark "${step.title}" as complete`}
                      >
                        <CheckCircle2 size={12} aria-hidden="true" />
                        Mark Done
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
