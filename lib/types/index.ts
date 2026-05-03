/**
 * VoteMarg Central Data Transfer Objects (DTO) and Interfaces
 * Enforces strict type boundaries across the application.
 */

export interface IVoterProfile {
  region?: string;
  isRegistered?: boolean;
  hasEpicCard?: boolean;
  isFirstTimeVoter?: boolean;
  accessibilityNeeds?: boolean;
}

export type VoterState = 
  | 'unregistered'
  | 'needs_epic_card'
  | 'registered'
  | 'ready_to_vote';

export interface ITimelineStep {
  id: string;
  title: string;
  description: string;
  actionUrl?: string;
  actionText?: string;
  deadline?: string;
  status: 'pending' | 'completed';
}

export interface IRegionData {
  code: string;
  name: string;
  registrationUrl: string;
  sampleBallotUrl?: string;
  pollingLocatorUrl: string;
  ceoPortalUrl: string;
  aadhaarLinkingUrl?: string;
  officialElectionUrl: string;
}
