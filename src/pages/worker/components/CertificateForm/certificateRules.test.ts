import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../../services/api/axiosConfig', () => ({ axiosInstance: {} }));
vi.mock('../../../../config/env', () => ({ env: { apiBaseUrl: 'https://api.test' } }));

import { CertificateType } from '../../../../services/api/certificate';
import { problemIn, workerOptions } from './certificateRules';

describe('problemIn', () => {
  it('finds nothing wrong with a normal certificate', () => {
    expect(problemIn({ type: CertificateType.License, issueDate: '2026-01-01', expiryDate: '2027-01-01' })).toBeUndefined();
    expect(problemIn({ type: CertificateType.License })).toBeUndefined();
  });

  it('asks what kind it is when the type is Other', () => {
    expect(problemIn({ type: CertificateType.Other, customTypeLabel: '  ' })).toMatch(/what kind/);
    expect(problemIn({ type: CertificateType.Other, customTypeLabel: 'Confined space' })).toBeUndefined();
  });

  it('stops an expiry date before the issue date, but not on the same day', () => {
    expect(problemIn({ type: CertificateType.License, issueDate: '2026-05-02', expiryDate: '2026-05-01' })).toMatch(/before/);
    expect(problemIn({ type: CertificateType.License, issueDate: '2026-05-02', expiryDate: '2026-05-02' })).toBeUndefined();
  });
});

describe('workerOptions', () => {
  it('sorts by name and leaves out a worker without an id', () => {
    expect(workerOptions([{ id: 2, name: 'Sam' }, { id: 1, name: 'Aisha' }, { name: 'Nobody' }])).toEqual([
      { value: 1, label: 'Aisha' },
      { value: 2, label: 'Sam' },
    ]);
  });

  it('tells two workers with the same name apart', () => {
    const labels = workerOptions([{ id: 1, name: 'Mo Ali', email: 'mo@a.example' }, { id: 2, name: 'Mo Ali' }]).map((one) => one.label);
    expect(labels).toEqual(['Mo Ali (mo@a.example)', 'Mo Ali (number 2)']);
  });
});
