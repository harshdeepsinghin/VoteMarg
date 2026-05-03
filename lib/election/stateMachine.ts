/**
 * Election State Machine
 * Deterministic rules engine for voter journey navigation.
 * No AI — safe, predictable, testable.
 */

export type ElectionState =
  | 'new_user'
  | 'onboarding'
  | 'unregistered'
  | 'registered'
  | 'needs_help_documents'
  | 'needs_deadlines'
  | 'ready_to_vote'
  | 'post_voting_info';

export type VoterMode = 'simple' | 'detailed';
export type AccessibilityMode = 'standard' | 'high_contrast' | 'simplified';

export interface UserProfile {
  state: ElectionState;
  region: string | null;           // e.g. "CA", "TX"
  country: string;                 // default "US"
  isRegistered: boolean | null;
  isFirstTimeVoter: boolean | null;
  mode: VoterMode;
  language: string;                // ISO 639-1 e.g. "en"
  accessibility: AccessibilityMode;
  completedSteps: string[];
  needsDocuments: boolean;
  nearestDeadlineDays: number | null;
}

export const defaultProfile = (): UserProfile => ({
  state: 'new_user',
  region: null,
  country: 'US',
  isRegistered: null,
  isFirstTimeVoter: null,
  mode: 'simple',
  language: 'en',
  accessibility: 'standard',
  completedSteps: [],
  needsDocuments: false,
  nearestDeadlineDays: null,
});

/**
 * Transition the user to the next appropriate state based on their profile.
 */
export function transition(profile: UserProfile): ElectionState {
  const { state, isRegistered, region, needsDocuments, nearestDeadlineDays } = profile;

  switch (state) {
    case 'new_user':
      return 'onboarding';

    case 'onboarding':
      if (!region) return 'onboarding'; // wait for region
      if (isRegistered === null) return 'onboarding'; // wait for registration answer
      if (isRegistered === false) return 'unregistered';
      if (needsDocuments) return 'needs_help_documents';
      if (nearestDeadlineDays !== null && nearestDeadlineDays <= 14) return 'needs_deadlines';
      return 'registered';

    case 'unregistered':
      if (isRegistered === true) return 'registered';
      return 'unregistered';

    case 'registered':
      if (needsDocuments) return 'needs_help_documents';
      if (nearestDeadlineDays !== null && nearestDeadlineDays <= 7) return 'needs_deadlines';
      return 'ready_to_vote';

    case 'needs_help_documents':
      if (!needsDocuments) return 'registered';
      return 'needs_help_documents';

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

/**
 * Apply a profile update and auto-advance the state.
 */
export function applyUpdate(
  profile: UserProfile,
  updates: Partial<UserProfile>
): UserProfile {
  const updated = { ...profile, ...updates };
  updated.state = transition(updated);
  return updated;
}

/**
 * Returns a human-readable label for a given state.
 */
export function stateLabel(state: ElectionState): string {
  const labels: Record<ElectionState, string> = {
    new_user: 'Welcome',
    onboarding: 'Getting Started',
    unregistered: 'Register to Vote',
    registered: 'Prepare to Vote',
    needs_help_documents: 'Gather Documents',
    needs_deadlines: 'Urgent: Upcoming Deadlines',
    ready_to_vote: 'Ready to Vote',
    post_voting_info: 'After You Vote',
  };
  return labels[state];
}

/**
 * Returns the priority level (for UI urgency styling).
 */
export function statePriority(state: ElectionState): 'low' | 'medium' | 'high' | 'urgent' {
  switch (state) {
    case 'needs_deadlines': return 'urgent';
    case 'needs_help_documents': return 'high';
    case 'unregistered': return 'high';
    case 'registered': return 'medium';
    case 'ready_to_vote': return 'medium';
    default: return 'low';
  }
}
