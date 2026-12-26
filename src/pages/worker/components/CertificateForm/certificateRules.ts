import { CertificateType } from '../../../../services/api/certificate';
import type { WorkerResponse } from '../../../../services/api';

export interface CertificateAnswers {
  type?: CertificateType;
  customTypeLabel?: string;
  issueDate?: string;
  expiryDate?: string;
}

/** What still has to be put right before a certificate can be saved, or nothing. Dates are "YYYY-MM-DD". */
export const problemIn = ({ type, customTypeLabel, issueDate, expiryDate }: CertificateAnswers): string | undefined => {
  if (type === CertificateType.Other && !customTypeLabel?.trim()) return 'Say what kind of certificate it is.';
  if (issueDate && expiryDate && expiryDate < issueDate) return 'The expiry date is before the issue date.';
  return undefined;
};

/** Workers by name. Two with the same name also show their email, so nobody gets someone else's certificate. */
export const workerOptions = (workers: WorkerResponse[]) => {
  const nameOf = (worker: WorkerResponse) => worker.name?.trim() || worker.email || `Worker ${worker.id}`;
  const times = new Map<string, number>();
  workers.forEach((worker) => times.set(nameOf(worker), (times.get(nameOf(worker)) ?? 0) + 1));
  return workers
    .filter((worker) => worker.id != null)
    .map((worker) => {
      const name = nameOf(worker);
      const same = times.get(name)! > 1;
      return { value: worker.id!, label: same ? `${name} (${worker.email && worker.email !== name ? worker.email : `number ${worker.id}`})` : name };
    })
    .sort((a, b) => a.label.localeCompare(b.label));
};
