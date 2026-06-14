import { describe, it, expect } from 'vitest';
import { getLevelFromPoints, getNextLevelProgress, paginate } from './helpers';
import { matchesSearch } from '../hooks/useGlobalSearch';

describe('getLevelFromPoints', () => {
  it('returns Beginner for low points', () => {
    expect(getLevelFromPoints(0)).toBe('Beginner');
    expect(getLevelFromPoints(50)).toBe('Beginner');
  });

  it('returns Silver at 250+ points', () => {
    expect(getLevelFromPoints(250)).toBe('Silver');
  });

  it('returns Diamond at 1000+ points', () => {
    expect(getLevelFromPoints(1000)).toBe('Diamond');
  });
});

describe('getNextLevelProgress', () => {
  it('calculates progress toward next level', () => {
    const result = getNextLevelProgress(150);
    expect(result.nextLevel).toBe('Silver');
    expect(result.remaining).toBe(100);
  });

  it('returns 100% at max level', () => {
    const result = getNextLevelProgress(1500);
    expect(result.progress).toBe(100);
    expect(result.nextLevel).toBeNull();
  });
});

describe('paginate', () => {
  it('splits items into pages', () => {
    const items = [1, 2, 3, 4, 5, 6, 7];
    const { data, totalPages } = paginate(items, 2, 3);
    expect(data).toEqual([4, 5, 6]);
    expect(totalPages).toBe(3);
  });
});

describe('matchesSearch', () => {
  it('matches case-insensitively', () => {
    expect(matchesSearch('kitchen', 'Clean Kitchen')).toBe(true);
    expect(matchesSearch('garden', 'Clean Kitchen')).toBe(false);
  });

  it('returns true for empty query', () => {
    expect(matchesSearch('', 'anything')).toBe(true);
  });
});
