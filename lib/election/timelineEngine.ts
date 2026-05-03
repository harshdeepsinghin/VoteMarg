/**
 * Timeline Engine
 * Computes personalized election milestones based on region and voter status.
 * Uses native Date APIs only — no date-fns dependency.
 */

import { regionData, RegionInfo } from './regionData';

export type StepStatus = 'completed' | 'active' | 'upcoming' | 'urgent' | 'missed';
export type StepCategory = 'registration' | 'document' | 'voting' | 'research' | 'reminder';

export interface TimelineStep {
  id: string;
  title: string;
  description: string;
  category: StepCategory;
  dueDate: Date | null;
  status: StepStatus;
  urgencyDays: number;
  isRequired: boolean;
  actionLabel: string;
  actionUrl: string | null;
  icon: string;
}

// ── Utility helpers (no external deps) ──────────────────────────────────────

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function diffInDays(target: Date, from: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((target.getTime() - from.getTime()) / msPerDay);
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Generate a personalized timeline for a given region and voter profile.
 */
export function generateTimeline(params: {
  regionCode: string;
  isRegistered: boolean;
  isFirstTimeVoter: boolean;
  completedStepIds: string[];
  referenceDate?: Date;
}): TimelineStep[] {
  const {
    regionCode,
    isRegistered,
    isFirstTimeVoter,
    completedStepIds,
    referenceDate = new Date(),
  } = params;

  const region: RegionInfo = regionData[regionCode] ?? regionData['DEFAULT'];
  const electionDate = new Date(region.nextElectionDate);

  const rawSteps = buildSteps(region, electionDate, isFirstTimeVoter);

  return rawSteps
    .filter(step => {
      if (isRegistered && step.category === 'registration') return false;
      return true;
    })
    .map(step => ({
      ...step,
      status: computeStatus(step, completedStepIds, referenceDate),
    }))
    .sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.getTime() - b.dueDate.getTime();
    });
}

function buildSteps(
  region: RegionInfo,
  electionDate: Date,
  isFirstTimeVoter: boolean
): Omit<TimelineStep, 'status'>[] {
  const steps: Omit<TimelineStep, 'status'>[] = [];

  steps.push({
    id: 'register',
    title: 'Register to Vote',
    description: `You must be registered by ${formatShortDate(addDays(electionDate, -region.registrationDeadlineDays))} to vote in this election.`,
    category: 'registration',
    dueDate: addDays(electionDate, -region.registrationDeadlineDays),
    urgencyDays: 7,
    isRequired: true,
    actionLabel: 'Register Now',
    actionUrl: region.registrationUrl,
    icon: '📋',
  });

  if (isFirstTimeVoter) {
    steps.push({
      id: 'check_id_requirements',
      title: 'Check ID Requirements',
      description: `${region.name} requires ${region.requiresPhotoId ? 'a photo ID' : 'proof of identity'} to vote. Make sure you have the right documents.`,
      category: 'document',
      dueDate: addDays(electionDate, -14),
      urgencyDays: 7,
      isRequired: region.requiresPhotoId,
      actionLabel: 'View ID Requirements',
      actionUrl: region.idInfoUrl,
      icon: '🪪',
    });
  }

  steps.push({
    id: 'research_candidates',
    title: 'Research Candidates & Measures',
    description: 'Review the ballot before election day so you can vote confidently and quickly.',
    category: 'research',
    dueDate: addDays(electionDate, -7),
    urgencyDays: 3,
    isRequired: false,
    actionLabel: 'View Sample Ballot',
    actionUrl: region.sampleBallotUrl,
    icon: '🔍',
  });

  if (region.mailVotingAvailable) {
    steps.push({
      id: 'request_mail_ballot',
      title: 'Request Mail-In Ballot',
      description: `Request your mail ballot by ${formatShortDate(addDays(electionDate, -region.mailBallotDeadlineDays))} to vote from home.`,
      category: 'voting',
      dueDate: addDays(electionDate, -region.mailBallotDeadlineDays),
      urgencyDays: 5,
      isRequired: false,
      actionLabel: 'Request Ballot',
      actionUrl: region.mailBallotUrl,
      icon: '✉️',
    });
  }

  steps.push({
    id: 'find_polling_place',
    title: 'Find Your Polling Place',
    description: 'Confirm your polling location ahead of election day to avoid surprises.',
    category: 'reminder',
    dueDate: addDays(electionDate, -3),
    urgencyDays: 2,
    isRequired: true,
    actionLabel: 'Find Polling Place',
    actionUrl: region.pollingLocatorUrl,
    icon: '📍',
  });

  steps.push({
    id: 'vote',
    title: 'Vote!',
    description: `Election Day is ${formatDate(electionDate)}. Polls are open ${region.pollHours}.`,
    category: 'voting',
    dueDate: electionDate,
    urgencyDays: 1,
    isRequired: true,
    actionLabel: 'View Election Info',
    actionUrl: region.officialElectionUrl,
    icon: '🗳️',
  });

  steps.push({
    id: 'track_ballot',
    title: 'Track Your Ballot',
    description: 'After voting, confirm your ballot was received and counted.',
    category: 'reminder',
    dueDate: addDays(electionDate, 7),
    urgencyDays: 0,
    isRequired: false,
    actionLabel: 'Track Ballot',
    actionUrl: region.ballotTrackingUrl,
    icon: '✅',
  });

  return steps;
}

function computeStatus(
  step: Omit<TimelineStep, 'status'>,
  completedStepIds: string[],
  now: Date
): StepStatus {
  if (completedStepIds.includes(step.id)) return 'completed';
  if (!step.dueDate) return 'upcoming';

  const daysUntilDue = diffInDays(step.dueDate, now);

  if (daysUntilDue < 0) return 'missed';
  if (daysUntilDue <= step.urgencyDays) return 'urgent';

  const windowStart = addDays(step.dueDate, -(step.urgencyDays + 14));
  if (now >= windowStart && now <= step.dueDate) return 'active';

  return 'upcoming';
}

/**
 * Get the single most urgent next action for the user.
 */
export function getNextAction(steps: TimelineStep[]): TimelineStep | null {
  const pending = steps.filter(s => s.status !== 'completed' && s.status !== 'missed');
  if (pending.length === 0) return null;

  for (const priority of ['urgent', 'active', 'upcoming'] as StepStatus[]) {
    const match = pending.find(s => s.status === priority);
    if (match) return match;
  }
  return pending[0];
}

/**
 * Get days until next election for a region.
 */
export function getDaysUntilElection(regionCode: string): number {
  const region = regionData[regionCode] ?? regionData['DEFAULT'];
  return diffInDays(new Date(region.nextElectionDate), new Date());
}
