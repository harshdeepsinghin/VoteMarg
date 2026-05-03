import {
  defaultProfile,
  transition,
  applyUpdate,
  stateLabel,
  statePriority,
  stateDescription,
  ElectionState,
  UserProfile,
} from '../../lib/election/stateMachine';

describe('Indian Election State Machine', () => {

  describe('defaultProfile()', () => {
    it('returns new_user state', () => {
      expect(defaultProfile().state).toBe('new_user');
    });
    it('has null region', () => {
      expect(defaultProfile().region).toBeNull();
    });
    it('has standard accessibility mode', () => {
      expect(defaultProfile().accessibilityMode).toBe('standard');
    });
  });

  describe('transition()', () => {
    it('new_user → onboarding', () => {
      expect(transition(defaultProfile())).toBe('onboarding');
    });

    it('onboarding with no region → stays onboarding', () => {
      const p = { ...defaultProfile(), state: 'onboarding' as ElectionState };
      expect(transition(p)).toBe('onboarding');
    });

    it('onboarding: unregistered voter → unregistered', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'onboarding', region: 'MH', isRegistered: false, hasEpicCard: false, isFirstTimeVoter: true };
      expect(transition(p)).toBe('unregistered');
    });

    it('onboarding: registered, no EPIC → needs_epic_card', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'onboarding', region: 'TN', isRegistered: true, hasEpicCard: false };
      expect(transition(p)).toBe('needs_epic_card');
    });

    it('onboarding: registered with EPIC, no deadline → registered', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'onboarding', region: 'DL', isRegistered: true, hasEpicCard: true, nearestDeadlineDays: 30 };
      expect(transition(p)).toBe('registered');
    });

    it('onboarding: registered, urgent deadline ≤ 14 days → needs_deadlines', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'onboarding', region: 'UP', isRegistered: true, hasEpicCard: true, nearestDeadlineDays: 10 };
      expect(transition(p)).toBe('needs_deadlines');
    });

    it('unregistered: becomes registered → registered', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'unregistered', region: 'KA', isRegistered: true, hasEpicCard: true };
      expect(transition(p)).toBe('registered');
    });

    it('unregistered stays if still not registered', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'unregistered', region: 'MH', isRegistered: false };
      expect(transition(p)).toBe('unregistered');
    });

    it('needs_epic_card: got card → registered', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'needs_epic_card', region: 'TN', hasEpicCard: true, isRegistered: true };
      expect(transition(p)).toBe('registered');
    });

    it('needs_epic_card: still no card → stays', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'needs_epic_card', region: 'TN', hasEpicCard: false };
      expect(transition(p)).toBe('needs_epic_card');
    });

    it('registered: missing EPIC → needs_epic_card', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'registered', region: 'UP', hasEpicCard: false, isRegistered: true };
      expect(transition(p)).toBe('needs_epic_card');
    });

    it('registered: deadline ≤ 7 days → needs_deadlines', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'registered', region: 'WB', hasEpicCard: true, isRegistered: true, nearestDeadlineDays: 5 };
      expect(transition(p)).toBe('needs_deadlines');
    });

    it('registered: all clear → ready_to_vote', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'registered', region: 'GJ', hasEpicCard: true, isRegistered: true, nearestDeadlineDays: 30 };
      expect(transition(p)).toBe('ready_to_vote');
    });

    it('ready_to_vote → post_voting_info', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'ready_to_vote' };
      expect(transition(p)).toBe('post_voting_info');
    });

    it('post_voting_info → stays post_voting_info', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'post_voting_info' };
      expect(transition(p)).toBe('post_voting_info');
    });

    it('needs_deadlines: no urgent deadline → registered', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'needs_deadlines', region: 'BR', hasEpicCard: true, isRegistered: true, nearestDeadlineDays: 30 };
      expect(transition(p)).toBe('registered');
    });
  });

  describe('applyUpdate()', () => {
    it('setting region moves from onboarding toward unregistered for unregistered voter', () => {
      const start: UserProfile = { ...defaultProfile(), state: 'onboarding' };
      const result = applyUpdate(start, { region: 'MH', isRegistered: false, hasEpicCard: false, isFirstTimeVoter: true });
      expect(result.region).toBe('MH');
      expect(result.state).toBe('unregistered');
    });

    it('marking registered + EPIC → ready path', () => {
      const start: UserProfile = { ...defaultProfile(), state: 'onboarding', region: 'TN' };
      const result = applyUpdate(start, { isRegistered: true, hasEpicCard: true, nearestDeadlineDays: 45 });
      expect(['registered', 'ready_to_vote']).toContain(result.state);
    });

    it('applying accessibility mode change preserves state', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'registered', region: 'DL', isRegistered: true, hasEpicCard: true, nearestDeadlineDays: 30 };
      const result = applyUpdate(p, { accessibilityMode: 'simplified' });
      expect(result.accessibilityMode).toBe('simplified');
      expect(['registered', 'ready_to_vote']).toContain(result.state);
    });

    it('setting isFirstTimeVoter flag works', () => {
      const p: UserProfile = { ...defaultProfile(), state: 'onboarding', region: 'KA', isRegistered: true, hasEpicCard: true };
      const result = applyUpdate(p, { isFirstTimeVoter: true });
      expect(result.isFirstTimeVoter).toBe(true);
    });
  });

  describe('stateLabel()', () => {
    it('returns correct label for each state', () => {
      const cases: [ElectionState, string][] = [
        ['new_user', 'Getting Started'],
        ['onboarding', 'Setting Up Your Profile'],
        ['unregistered', 'Not Yet Registered'],
        ['registered', 'Registered Voter'],
        ['needs_epic_card', 'EPIC Card Pending'],
        ['needs_deadlines', 'Deadline Approaching'],
        ['ready_to_vote', 'Ready to Vote!'],
        ['post_voting_info', 'Voted ✓'],
      ];
      cases.forEach(([state, label]) => {
        expect(stateLabel(state)).toBe(label);
      });
    });
  });

  describe('statePriority()', () => {
    it('urgent for needs_deadlines', () => expect(statePriority('needs_deadlines')).toBe('urgent'));
    it('high for unregistered', () => expect(statePriority('unregistered')).toBe('high'));
    it('high for needs_epic_card', () => expect(statePriority('needs_epic_card')).toBe('high'));
    it('medium for registered', () => expect(statePriority('registered')).toBe('medium'));
    it('low for new_user', () => expect(statePriority('new_user')).toBe('low'));
    it('low for post_voting_info', () => expect(statePriority('post_voting_info')).toBe('low'));
  });

  describe('stateDescription()', () => {
    it('returns non-empty description for all states', () => {
      const states: ElectionState[] = [
        'new_user', 'onboarding', 'unregistered', 'registered',
        'needs_epic_card', 'needs_deadlines', 'ready_to_vote', 'post_voting_info',
      ];
      states.forEach(s => {
        expect(stateDescription(s)).toBeTruthy();
      });
    });

    it('unregistered description mentions electoral roll', () => {
      expect(stateDescription('unregistered').toLowerCase()).toContain('electoral roll');
    });
  });
});
