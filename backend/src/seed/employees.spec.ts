import { SEED_EMPLOYEES } from './employees';

describe('SEED_EMPLOYEES', () => {
  it('has unique sfIds', () => {
    const ids = SEED_EMPLOYEES.map((e) => e.sfId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps allocation within the mirror range (0-100, two decimals)', () => {
    for (const { allocation } of SEED_EMPLOYEES) {
      expect(allocation).toBeGreaterThanOrEqual(0);
      expect(allocation).toBeLessThanOrEqual(100);
      expect(Math.round(allocation * 100)).toBe(allocation * 100);
    }
  });

  it('covers empty values the screen must show as empty', () => {
    expect(SEED_EMPLOYEES.some((e) => e.skills.length === 0)).toBe(true);
    expect(SEED_EMPLOYEES.some((e) => e.profileDesc === '')).toBe(true);
  });
});
