/**
 * Indian Election State Machine
 * Deterministic voter journey states for Indian electoral process.
 * Based on ECI (Election Commission of India) guidelines.
 */

export type ElectionState =
  | 'new_user'
  | 'onboarding'
  | 'unregistered'          // needs to register on voterportal.eci.gov.in
  | 'registered'            // on electoral roll
  | 'needs_epic_card'       // registered but EPIC card not received
  | 'needs_deadlines'       // critical deadline approaching
  | 'ready_to_vote'         // fully prepared
  | 'post_voting_info';     // voted, post-election guidance

export interface UserProfile {
  state: ElectionState;
  region: string | null;            // Indian state code
  isRegistered: boolean | null;     // on electoral roll
  hasEpicCard: boolean | null;      // EPIC (Voter ID card)
  hasAadhaar: boolean | null;       // Aadhaar linking status
  isFirstTimeVoter: boolean | null;
  nearestDeadlineDays: number | null;
  preferredLanguage: string;        // 'en', 'hi', 'ta', 'bn', 'mr', etc.
  accessibilityMode: 'standard' | 'simplified' | 'high-contrast';
  constituencyType: 'Lok Sabha' | 'Vidhan Sabha' | 'Rajya Sabha' | null;
  language: string;
}

export function defaultProfile(): UserProfile {
  return {
    state: 'new_user',
    region: null,
    isRegistered: null,
    hasEpicCard: null,
    hasAadhaar: null,
    isFirstTimeVoter: null,
    nearestDeadlineDays: null,
    preferredLanguage: 'en',
    accessibilityMode: 'standard',
    constituencyType: null,
    language: 'en',
  };
}

// ── Transitions ──────────────────────────────────────────────────────────────

export function transition(profile: UserProfile): ElectionState {
  const { state, region, isRegistered, hasEpicCard, nearestDeadlineDays } = profile;

  switch (state) {
    case 'new_user':
      return 'onboarding';

    case 'onboarding':
      if (!region || isRegistered === null) return 'onboarding';
      if (!isRegistered) return 'unregistered';
      if (!hasEpicCard) return 'needs_epic_card';
      if (nearestDeadlineDays !== null && nearestDeadlineDays <= 14) return 'needs_deadlines';
      return 'registered';

    case 'unregistered':
      if (isRegistered) return 'registered';
      return 'unregistered';

    case 'needs_epic_card':
      if (hasEpicCard) return 'registered';
      return 'needs_epic_card';

    case 'registered':
      if (!hasEpicCard) return 'needs_epic_card';
      if (nearestDeadlineDays !== null && nearestDeadlineDays <= 7) return 'needs_deadlines';
      return 'ready_to_vote';

    case 'needs_deadlines':
      if (nearestDeadlineDays === null || nearestDeadlineDays > 14) return 'registered';
      return 'needs_deadlines';

    case 'ready_to_vote':
      return 'post_voting_info';

    case 'post_voting_info':
      return 'post_voting_info';

    default:
      return 'new_user';
  }
}

export function applyUpdate(
  profile: UserProfile,
  update: Partial<Omit<UserProfile, 'state'>>
): UserProfile {
  const merged = { ...profile, ...update };
  const nextState = transition(merged);
  return { ...merged, state: nextState };
}

// ── Display helpers ──────────────────────────────────────────────────────────

export function stateLabel(state: ElectionState): string {
  return {
    new_user: 'Getting Started',
    onboarding: 'Setting Up Your Profile',
    unregistered: 'Not Yet Registered',
    registered: 'Registered Voter',
    needs_epic_card: 'EPIC Card Pending',
    needs_deadlines: 'Deadline Approaching',
    ready_to_vote: 'Ready to Vote!',
    post_voting_info: 'Voted ✓',
  }[state] ?? state;
}

export function statePriority(state: ElectionState): 'urgent' | 'high' | 'medium' | 'low' {
  return {
    new_user: 'low',
    onboarding: 'low',
    unregistered: 'high',
    registered: 'medium',
    needs_epic_card: 'high',
    needs_deadlines: 'urgent',
    ready_to_vote: 'medium',
    post_voting_info: 'low',
  }[state] as 'urgent' | 'high' | 'medium' | 'low' ?? 'low';
}

export function stateDescription(state: ElectionState): string {
  return {
    new_user: 'Welcome to VoteMarg — your Indian election guide.',
    onboarding: 'Tell us about yourself so we can personalise your voting journey.',
    unregistered: 'You need to register on the electoral roll before you can vote.',
    registered: 'Your name is on the electoral roll. Time to prepare for Election Day.',
    needs_epic_card: 'Your EPIC (Voter ID) card is needed to vote at the polling booth.',
    needs_deadlines: 'An important election deadline is coming up — act now!',
    ready_to_vote: 'Everything is in order. You\'re set to vote!',
    post_voting_info: 'Thank you for voting! Here\'s how to track results and stay engaged.',
  }[state] ?? '';
}
