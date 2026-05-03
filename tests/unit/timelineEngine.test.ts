import { generateTimeline, getNextAction, getDaysUntilElection } from '../../lib/election/timelineEngine';

describe('Indian Election Timeline Engine', () => {

  const baseParams = {
    regionCode: 'MH',
    isRegistered: false,
    isFirstTimeVoter: true,
    hasEpicCard: false,
    completedStepIds: [],
  };

  describe('generateTimeline()', () => {
    it('returns an array of timeline steps', () => {
      const steps = generateTimeline(baseParams);
      expect(Array.isArray(steps)).toBe(true);
      expect(steps.length).toBeGreaterThan(0);
    });

    it('unregistered voter includes register step', () => {
      const steps = generateTimeline(baseParams);
      expect(steps.some(s => s.id === 'register')).toBe(true);
    });

    it('already registered voter does not see register step', () => {
      const steps = generateTimeline({ ...baseParams, isRegistered: true });
      expect(steps.some(s => s.id === 'register')).toBe(false);
    });

    it('voter without EPIC card sees EPIC step', () => {
      const steps = generateTimeline({ ...baseParams, hasEpicCard: false });
      expect(steps.some(s => s.id === 'get_epic_card')).toBe(true);
    });

    it('voter with EPIC card does not see EPIC step', () => {
      const steps = generateTimeline({ ...baseParams, hasEpicCard: true, isRegistered: true });
      expect(steps.some(s => s.id === 'get_epic_card')).toBe(false);
    });

    it('first-time voter sees Aadhaar linking step', () => {
      const steps = generateTimeline({ ...baseParams, isFirstTimeVoter: true });
      expect(steps.some(s => s.id === 'link_aadhaar')).toBe(true);
    });

    it('experienced voter does not see Aadhaar step', () => {
      const steps = generateTimeline({ ...baseParams, isFirstTimeVoter: false });
      expect(steps.some(s => s.id === 'link_aadhaar')).toBe(false);
    });

    it('all steps have required fields', () => {
      const steps = generateTimeline(baseParams);
      steps.forEach(step => {
        expect(step.id).toBeTruthy();
        expect(step.title).toBeTruthy();
        expect(step.description).toBeTruthy();
        expect(step.icon).toBeTruthy();
        expect(step.actionLabel).toBeTruthy();
        expect(['registration', 'document', 'voting', 'research', 'reminder']).toContain(step.category);
        expect(['completed', 'active', 'upcoming', 'urgent', 'missed']).toContain(step.status);
      });
    });

    it('vote step is always present', () => {
      const steps = generateTimeline({ ...baseParams, isRegistered: true, hasEpicCard: true });
      expect(steps.some(s => s.id === 'vote')).toBe(true);
    });

    it('track_results step is present', () => {
      const steps = generateTimeline(baseParams);
      expect(steps.some(s => s.id === 'track_results')).toBe(true);
    });

    it('steps are sorted by due date ascending', () => {
      const steps = generateTimeline({ ...baseParams, isRegistered: true, hasEpicCard: true });
      const withDates = steps.filter(s => s.dueDate !== null);
      for (let i = 1; i < withDates.length; i++) {
        expect(withDates[i].dueDate!.getTime()).toBeGreaterThanOrEqual(withDates[i - 1].dueDate!.getTime());
      }
    });

    it('completed step ids are reflected in status', () => {
      const steps = generateTimeline({ ...baseParams, isRegistered: true, hasEpicCard: true, completedStepIds: ['vote'] });
      const voteStep = steps.find(s => s.id === 'vote');
      expect(voteStep?.status).toBe('completed');
    });

    it('steps from Tamil Nadu use TN region data', () => {
      const steps = generateTimeline({ ...baseParams, regionCode: 'TN', isRegistered: true, hasEpicCard: true });
      expect(steps.some(s => s.actionUrl?.includes('tn.gov.in'))).toBe(true);
    });

    it('DEFAULT region works as fallback', () => {
      const steps = generateTimeline({ ...baseParams, regionCode: 'XX_INVALID', isRegistered: true, hasEpicCard: true });
      expect(steps.length).toBeGreaterThan(0);
    });

    it('postal ballot step is present for MH', () => {
      const steps = generateTimeline({ ...baseParams, isRegistered: true, hasEpicCard: true });
      expect(steps.some(s => s.id === 'postal_ballot')).toBe(true);
    });
  });

  describe('getNextAction()', () => {
    it('returns null when all steps completed', () => {
      const steps = generateTimeline({ ...baseParams, isRegistered: true, hasEpicCard: true });
      const allCompleted = steps.map(s => ({ ...s, status: 'completed' as const }));
      expect(getNextAction(allCompleted)).toBeNull();
    });

    it('returns the first non-completed step', () => {
      const steps = generateTimeline({ ...baseParams, isRegistered: true, hasEpicCard: true });
      const next = getNextAction(steps);
      expect(next).not.toBeNull();
      expect(next?.status).not.toBe('completed');
    });

    it('prioritises urgent over active', () => {
      const steps = generateTimeline({ ...baseParams, isRegistered: true, hasEpicCard: true });
      const mixed = steps.map((s, i) => ({
        ...s,
        status: (i === 0 ? 'active' : i === 1 ? 'urgent' : 'upcoming') as any,
      }));
      const next = getNextAction(mixed);
      expect(next?.status).toBe('urgent');
    });
  });

  describe('getDaysUntilElection()', () => {
    it('returns a non-negative number for MH', () => {
      const days = getDaysUntilElection('MH');
      expect(days).toBeGreaterThanOrEqual(0);
    });

    it('returns a number for DEFAULT', () => {
      const days = getDaysUntilElection('DEFAULT');
      expect(typeof days).toBe('number');
    });

    it('returns a number for invalid code (falls back to DEFAULT)', () => {
      const days = getDaysUntilElection('ZZ');
      expect(typeof days).toBe('number');
    });
  });
});
