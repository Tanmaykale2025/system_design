import { describe, it, expect } from 'vitest';
import { getStatusConfig, getCategoryBadge } from '../utils/formatters';

describe('Formatters and Visual Configs', () => {
  it('returns appropriate styling for Completed status', () => {
    const config = getStatusConfig('Completed');
    expect(config.label).toBe('Completed');
    expect(config.badgeBg).toContain('emerald');
  });

  it('returns appropriate styling for In Progress status', () => {
    const config = getStatusConfig('In Progress');
    expect(config.label).toBe('In Progress');
    expect(config.badgeBg).toContain('amber');
  });

  it('returns appropriate styling for Missed status', () => {
    const config = getStatusConfig('Missed');
    expect(config.label).toBe('Missed');
    expect(config.badgeBg).toContain('rose');
  });

  it('returns correct category badges', () => {
    expect(getCategoryBadge('HLD')).toContain('indigo');
    expect(getCategoryBadge('LLD')).toContain('purple');
  });
});
