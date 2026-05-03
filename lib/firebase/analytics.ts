/**
 * VoteMarg — Firebase Analytics Wrapper
 *
 * Provides type-safe GA4 event tracking using Firebase Analytics.
 * All events are civic-purpose only — no PII is logged.
 *
 * Event taxonomy follows Google Analytics 4 naming conventions.
 * @module lib/firebase/analytics
 */

'use client';

import { logEvent as firebaseLogEvent, setUserProperties } from 'firebase/analytics';
import { analytics } from './client';

/** All trackable event names in VoteMarg */
export type VoteEvent =
  | 'onboarding_started'
  | 'onboarding_completed'
  | 'state_selected'
  | 'voter_status_set'
  | 'step_completed'
  | 'step_skipped'
  | 'question_asked'
  | 'rule_matched'
  | 'gemini_called'
  | 'booth_searched'
  | 'calendar_reminder_added'
  | 'tab_changed'
  | 'faq_opened'
  | 'glossary_viewed'
  | 'quick_link_clicked'
  | 'voice_input_used'
  | 'quick_question_used';

export interface EventParams {
  state?: string;
  step_id?: string;
  step_title?: string;
  question_length?: number;
  source?: 'rules_engine' | 'gemini';
  tab?: string;
  term?: string;
  link_id?: string;
  constituency_type?: 'Lok Sabha' | 'Vidhan Sabha' | 'Rajya Sabha';
}

/**
 * Log a custom GA4 event.
 * Silently no-ops if analytics is not initialised (SSR, analytics blocked).
 *
 * @param event - The event name from VoteEvent union
 * @param params - Optional event parameters (no PII)
 */
export function logEvent(event: VoteEvent, params?: EventParams): void {
  try {
    if (!analytics) return;
    firebaseLogEvent(analytics, event, {
      app_name: 'votemarg',
      ...params,
    });
  } catch {
    // Analytics errors must never crash the app
  }
}

/**
 * Set non-identifying user properties for segmentation.
 * Only sets civic context — no names, emails, or addresses.
 *
 * @param props - User properties (state, constituency type)
 */
export function setVoterProperties(props: {
  state?: string;
  constituency_type?: string;
  is_first_time_voter?: boolean;
}): void {
  try {
    if (!analytics) return;
    setUserProperties(analytics, {
      voter_state: props.state ?? 'unknown',
      constituency_type: props.constituency_type ?? 'unknown',
      first_time_voter: props.is_first_time_voter ? 'yes' : 'no',
    });
  } catch {
    // Silently ignore
  }
}
