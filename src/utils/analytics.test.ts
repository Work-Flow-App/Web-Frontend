import { describe, expect, it } from 'vitest';
import { toCampaignQuery, toReportPath } from './analytics';

describe('analytics page location', () => {
  it('keeps campaign tags and drops everything else', () => {
    expect(toCampaignQuery('?utm_source=google&utm_campaign=spring&token=secret&search=smith&gclid=abc')).toBe(
      '?utm_source=google&utm_campaign=spring&gclid=abc'
    );
  });

  it('adds nothing when there are no campaign tags', () => {
    expect(toCampaignQuery('?search=smith')).toBe('');
    expect(toCampaignQuery('')).toBe('');
  });

  it('groups job pages together', () => {
    expect(toReportPath('/company/jobs/47/details')).toBe('/company/jobs/:id/details');
  });
});
