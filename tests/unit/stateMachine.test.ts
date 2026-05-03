/**
 * Unit tests for the Election State Machine
 * Tests all state transitions and edge cases.
 */

import {
  transition,
  applyUpdate,
  defaultProfile,
  stateLabel,
  statePriority,
  UserProfile,
  ElectionState,
} from '../../lib/election/stateMachine';

describe('Election State Machine — transition()', () => {
  const base = defaultProfile();

  test('new_user transitions to onboarding', () => {
    expect(transition({ ...base, state: 'new_user' })).toBe('onboarding');
  });

  test('onboarding waits if region missing', () => {
    expect(transition({ ...base, state: 'onboarding', region: null, isRegistered: true })).toBe('onboarding');
  });

  test('onboarding waits if registration status unknown', () => {
    expect(transition({ ...base, state: 'onboarding', region: 'CA', isRegistered: null })).toBe('onboarding');
  });

  test('onboarding → unregistered when not registered', () => {
    expect(transition({ ...base, state: 'onboarding', region: 'CA', isRegistered: false })).toBe('unregistered');
  });

  test('onboarding → needs_help_documents when needsDocuments=true', () => {
    expect(
      transition({ ...base, state: 'onboarding', region: 'CA', isRegistered: true, needsDocuments: true })
    ).toBe('needs_help_documents');
  });

  test('onboarding → needs_deadlines when deadline ≤ 14 days', () => {
    expect(
      transition({ ...base, state: 'onboarding', region: 'CA', isRegistered: true, nearestDeadlineDays: 10 })
    ).toBe('needs_deadlines');
  });

  test('onboarding → registered when fully qualified', () => {
    expect(
      transition({ ...base, state: 'onboarding', region: 'CA', isRegistered: true })
    ).toBe('registered');
  });

  test('unregistered stays unregistered when still not registered', () => {
    expect(transition({ ...base, state: 'unregistered', isRegistered: false })).toBe('unregistered');
  });

  test('unregistered → registered when registration complete', () => {
    expect(transition({ ...base, state: 'unregistered', isRegistered: true })).toBe('registered');
  });

  test('registered → needs_help_documents', () => {
    expect(transition({ ...base, state: 'registered', needsDocuments: true })).toBe('needs_help_documents');
  });

  test('registered → needs_deadlines when 7 or fewer days', () => {
    expect(transition({ ...base, state: 'registered', nearestDeadlineDays: 5 })).toBe('needs_deadlines');
  });

  test('registered → ready_to_vote normally', () => {
    expect(transition({ ...base, state: 'registered' })).toBe('ready_to_vote');
  });

  test('ready_to_vote → post_voting_info', () => {
    expect(transition({ ...base, state: 'ready_to_vote' })).toBe('post_voting_info');
  });

  test('post_voting_info stays in post_voting_info', () => {
    expect(transition({ ...base, state: 'post_voting_info' })).toBe('post_voting_info');
  });

  test('needs_help_documents → registered when docs no longer needed', () => {
    expect(transition({ ...base, state: 'needs_help_documents', needsDocuments: false })).toBe('registered');
  });

  test('needs_deadlines → registered when deadline clears', () => {
    expect(transition({ ...base, state: 'needs_deadlines', nearestDeadlineDays: null })).toBe('registered');
  });
});

describe('Election State Machine — applyUpdate()', () => {
  test('sets region and auto-transitions', () => {
    const updated = applyUpdate(
      { ...defaultProfile(), state: 'onboarding' },
      { region: 'CA', isRegistered: true }
    );
    expect(updated.region).toBe('CA');
    expect(updated.state).toBe('registered');
  });

  test('handles first-time voter path (single transition from new_user → onboarding)', () => {
    // applyUpdate does one transition step; new_user always moves to onboarding first
    const updated = applyUpdate(defaultProfile(), {
      region: 'TX',
      isRegistered: false,
      isFirstTimeVoter: true,
    });
    // From new_user, one transition brings us to onboarding
    expect(updated.state).toBe('onboarding');
    // A second transition (now onboarding + isRegistered=false) should yield unregistered
    const updated2 = applyUpdate(updated, {});
    expect(updated2.state).toBe('unregistered');
  });
});

describe('State labels and priority', () => {
  const states: ElectionState[] = [
    'new_user', 'onboarding', 'unregistered', 'registered',
    'needs_help_documents', 'needs_deadlines', 'ready_to_vote', 'post_voting_info',
  ];

  test('all states have a label', () => {
    states.forEach(state => {
      expect(stateLabel(state)).toBeTruthy();
    });
  });

  test('needs_deadlines is urgent', () => {
    expect(statePriority('needs_deadlines')).toBe('urgent');
  });

  test('unregistered is high priority', () => {
    expect(statePriority('unregistered')).toBe('high');
  });

  test('new_user is low priority', () => {
    expect(statePriority('new_user')).toBe('low');
  });
});
