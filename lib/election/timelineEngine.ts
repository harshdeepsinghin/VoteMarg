/**
 * Indian Election Timeline Engine
 * Generates personalised milestones for Indian voters.
 * Based on ECI guidelines and Indian electoral law.
 * Uses native Date APIs only — no external dependencies.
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
  hindiLabel?: string;
}

// ── Native Date helpers ──────────────────────────────────────────────────────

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
  return date.toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    month: 'long', day: 'numeric', year: 'numeric',
  });
}

// ── Public API ───────────────────────────────────────────────────────────────

export function generateTimeline(params: {
  regionCode: string;
  isRegistered: boolean;
  isFirstTimeVoter: boolean;
  hasEpicCard?: boolean;
  completedStepIds: string[];
  referenceDate?: Date;
}): TimelineStep[] {
  const {
    regionCode,
    isRegistered,
    isFirstTimeVoter,
    hasEpicCard = true,
    completedStepIds,
    referenceDate = new Date(),
  } = params;

  const region: RegionInfo = regionData[regionCode] ?? regionData['DEFAULT'];
  const electionDate = new Date(region.nextElectionDate);

  const rawSteps = buildIndianSteps(region, electionDate, isFirstTimeVoter, hasEpicCard);

  return rawSteps
    .filter(step => {
      if (isRegistered && step.id === 'register') return false;
      if (hasEpicCard && step.id === 'get_epic_card') return false;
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

function buildIndianSteps(
  region: RegionInfo,
  electionDate: Date,
  isFirstTimeVoter: boolean,
  hasEpicCard: boolean,
): Omit<TimelineStep, 'status'>[] {
  const steps: Omit<TimelineStep, 'status'>[] = [];

  // 1. Register on electoral roll (Form 6)
  steps.push({
    id: 'register',
    title: 'Register on Electoral Roll',
    description: `Submit Form 6 on the National Voters\' Service Portal (NVSP) by ${formatShortDate(addDays(electionDate, -region.registrationDeadlineDays))}. You must be 18+ as of 1st January of the qualifying year.`,
    category: 'registration',
    dueDate: addDays(electionDate, -region.registrationDeadlineDays),
    urgencyDays: 7,
    isRequired: true,
    actionLabel: 'Register on NVSP',
    actionUrl: region.registrationUrl,
    icon: '📋',
    hindiLabel: 'मतदाता सूची में नाम दर्ज करें',
  });

  // 2. Get EPIC card (Voter ID card)
  steps.push({
    id: 'get_epic_card',
    title: 'Get Your EPIC Card (Voter ID)',
    description: 'Your EPIC (Elector\'s Photo Identity Card) is issued by ECI and is required for identification at the polling booth. Apply online via voterportal.eci.gov.in.',
    category: 'document',
    dueDate: addDays(electionDate, -21),
    urgencyDays: 7,
    isRequired: true,
    actionLabel: 'Apply for EPIC Card',
    actionUrl: region.idInfoUrl,
    icon: '🪪',
    hindiLabel: 'मतदाता फोटो पहचान पत्र',
  });

  // 3. Link Aadhaar (optional but encouraged)
  if (isFirstTimeVoter) {
    steps.push({
      id: 'link_aadhaar',
      title: 'Link Aadhaar to Voter ID (Optional)',
      description: 'Voluntarily link your Aadhaar number to your voter ID to strengthen the electoral roll and avoid duplicate entries. This is not mandatory.',
      category: 'document',
      dueDate: addDays(electionDate, -20),
      urgencyDays: 5,
      isRequired: false,
      actionLabel: 'Link Aadhaar',
      actionUrl: region.aadhaarLinkingUrl,
      icon: '🔗',
      hindiLabel: 'आधार लिंक करें',
    });
  }

  // 4. Verify your name on the electoral roll
  steps.push({
    id: 'verify_name',
    title: 'Verify Your Name on Electoral Roll',
    description: 'Check that your name, photo, and address are correct in the electoral roll. Any corrections can be made via Form 8 on the NVSP portal.',
    category: 'registration',
    dueDate: addDays(electionDate, -15),
    urgencyDays: 5,
    isRequired: true,
    actionLabel: 'Check Electoral Roll',
    actionUrl: region.registrationUrl,
    icon: '✅',
    hindiLabel: 'मतदाता सूची में नाम जाँचें',
  });

  // 5. Find your polling booth
  steps.push({
    id: 'find_polling_booth',
    title: 'Find Your Polling Booth',
    description: `Locate your assigned polling station via the ECI booth locator. You can only vote at your registered polling booth in ${region.name}.`,
    category: 'reminder',
    dueDate: addDays(electionDate, -5),
    urgencyDays: 3,
    isRequired: true,
    actionLabel: 'Find Polling Booth',
    actionUrl: region.pollingLocatorUrl,
    icon: '📍',
    hindiLabel: 'मतदान केंद्र खोजें',
  });

  // 6. Know your constituency and candidates
  steps.push({
    id: 'know_constituency',
    title: 'Know Your Constituency & Candidates',
    description: `You are voting in a ${region.typeOfElection} constituency. Research all candidates and parties before Election Day — check their affidavits on ECI\'s website.`,
    category: 'research',
    dueDate: addDays(electionDate, -7),
    urgencyDays: 3,
    isRequired: false,
    actionLabel: 'View Candidate Info',
    actionUrl: region.officialElectionUrl,
    icon: '🔍',
    hindiLabel: 'उम्मीदवारों की जानकारी',
  });

  // 7. Postal ballot (for eligible voters)
  if (region.mailVotingAvailable) {
    steps.push({
      id: 'postal_ballot',
      title: 'Apply for Postal Ballot (if eligible)',
      description: `Postal ballot is available for seniors (85+), persons with disabilities, essential services voters, and those on election duty. Apply by ${formatShortDate(addDays(electionDate, -region.mailBallotDeadlineDays))}.`,
      category: 'voting',
      dueDate: addDays(electionDate, -region.mailBallotDeadlineDays),
      urgencyDays: 3,
      isRequired: false,
      actionLabel: 'Apply Postal Ballot',
      actionUrl: region.mailBallotUrl,
      icon: '✉️',
      hindiLabel: 'डाक मतपत्र',
    });
  }

  // 8. Know what to bring on Election Day
  steps.push({
    id: 'prepare_id',
    title: 'Prepare Your Voter ID for Election Day',
    description: 'Bring your EPIC card to the polling booth. If your EPIC isn\'t available, ECI accepts 12 alternative documents: Aadhaar, PAN, Passport, Driving Licence, Service ID (Govt), Bank Passbook, MNREGA job card, Smart Card (Health), Pension doc, NPR Smart Card, or CGHS photo card.',
    category: 'reminder',
    dueDate: addDays(electionDate, -1),
    urgencyDays: 1,
    isRequired: true,
    actionLabel: 'View Accepted IDs',
    actionUrl: region.idInfoUrl,
    icon: '💼',
    hindiLabel: 'मतदान दिवस की तैयारी',
  });

  // 9. Vote!
  steps.push({
    id: 'vote',
    title: 'Vote on Election Day!',
    description: `Elections in ${region.name} are on ${formatDate(electionDate)}. Polls are open ${region.pollHours}. Use the EVM (Electronic Voting Machine). You can choose NOTA (None of the Above) if you wish.`,
    category: 'voting',
    dueDate: electionDate,
    urgencyDays: 1,
    isRequired: true,
    actionLabel: 'Election Day Info',
    actionUrl: region.officialElectionUrl,
    icon: '🗳️',
    hindiLabel: 'मतदान करें!',
  });

  // 10. Track results
  steps.push({
    id: 'track_results',
    title: 'Track Election Results',
    description: 'Results are counted and declared usually 2–4 days after polling ends. Follow live results on results.eci.gov.in.',
    category: 'reminder',
    dueDate: addDays(electionDate, 3),
    urgencyDays: 0,
    isRequired: false,
    actionLabel: 'Track Results',
    actionUrl: region.ballotTrackingUrl,
    icon: '📊',
    hindiLabel: 'चुनाव परिणाम',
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

export function getNextAction(steps: TimelineStep[]): TimelineStep | null {
  const pending = steps.filter(s => s.status !== 'completed' && s.status !== 'missed');
  if (pending.length === 0) return null;
  for (const priority of ['urgent', 'active', 'upcoming'] as StepStatus[]) {
    const match = pending.find(s => s.status === priority);
    if (match) return match;
  }
  return pending[0];
}

export function getDaysUntilElection(regionCode: string): number {
  const region = regionData[regionCode] ?? regionData['DEFAULT'];
  return diffInDays(new Date(region.nextElectionDate), new Date());
}
