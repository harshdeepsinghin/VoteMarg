/**
 * Unit tests for the Timeline Engine
 */

import { generateTimeline, getNextAction, getDaysUntilElection } from '../../lib/election/timelineEngine';

describe('Timeline Engine — generateTimeline()', () => {
  const baseParams = {
    regionCode: 'CA',
    isRegistered: false,
    isFirstTimeVoter: true,
    completedStepIds: [],
  };

  test('returns non-empty timeline for unregistered first-time voter', () => {
    const steps = generateTimeline(baseParams);
    expect(steps.length).toBeGreaterThan(0);
  });

  test('includes registration step for unregistered voter', () => {
    const steps = generateTimeline({ ...baseParams, isRegistered: false });
    const reg = steps.find(s => s.id === 'register');
    expect(reg).toBeDefined();
  });

  test('excludes registration step for registered voter', () => {
    const steps = generateTimeline({ ...baseParams, isRegistered: true });
    const reg = steps.find(s => s.id === 'register');
    expect(reg).toBeUndefined();
  });

  test('includes ID check for first-time voter', () => {
    const steps = generateTimeline({ ...baseParams, isFirstTimeVoter: true });
    const idStep = steps.find(s => s.id === 'check_id_requirements');
    expect(idStep).toBeDefined();
  });

  test('all steps have required fields', () => {
    const steps = generateTimeline(baseParams);
    steps.forEach(step => {
      expect(step.id).toBeTruthy();
      expect(step.title).toBeTruthy();
      expect(step.description).toBeTruthy();
      expect(step.status).toMatch(/completed|active|upcoming|urgent|missed/);
      expect(step.icon).toBeTruthy();
    });
  });

  test('completed steps are marked correctly', () => {
    const steps = generateTimeline({ ...baseParams, completedStepIds: ['register'] });
    // Registration step is excluded for unregistered, so test with an included step
    const registeredSteps = generateTimeline({
      ...baseParams,
      isRegistered: true,
      completedStepIds: ['research_candidates'],
    });
    const research = registeredSteps.find(s => s.id === 'research_candidates');
    expect(research?.status).toBe('completed');
  });

  test('steps are sorted by due date', () => {
    const steps = generateTimeline(baseParams);
    const withDates = steps.filter(s => s.dueDate !== null);
    for (let i = 1; i < withDates.length; i++) {
      expect(withDates[i].dueDate!.getTime()).toBeGreaterThanOrEqual(
        withDates[i - 1].dueDate!.getTime()
      );
    }
  });

  test('falls back to DEFAULT region for unknown code', () => {
    const steps = generateTimeline({ ...baseParams, regionCode: 'ZZ' });
    expect(steps.length).toBeGreaterThan(0);
  });
});

describe('Timeline Engine — getNextAction()', () => {
  test('returns null when all steps completed', () => {
    const steps = generateTimeline({
      regionCode: 'CA',
      isRegistered: true,
      isFirstTimeVoter: false,
      completedStepIds: ['research_candidates', 'find_polling_place', 'vote', 'track_ballot', 'request_mail_ballot'],
    });
    const allCompleted = steps.map(s => ({ ...s, status: 'completed' as const }));
    expect(getNextAction(allCompleted)).toBeNull();
  });

  test('returns the most urgent pending step', () => {
    const steps = generateTimeline({
      regionCode: 'CA',
      isRegistered: true,
      isFirstTimeVoter: false,
      completedStepIds: [],
    });
    const action = getNextAction(steps);
    expect(action).not.toBeNull();
    expect(action?.status).not.toBe('completed');
  });
});

describe('getDaysUntilElection()', () => {
  test('returns a positive number for upcoming election', () => {
    const days = getDaysUntilElection('CA');
    expect(days).toBeGreaterThan(0);
  });

  test('returns a number for unknown region (uses default)', () => {
    const days = getDaysUntilElection('ZZ');
    expect(typeof days).toBe('number');
  });
});
