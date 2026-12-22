/**
 * Storage sizes in decimal units (1 GB = 1,000,000,000 bytes), the same units plan storage
 * limits are sold in (see subscriptionPricing). Use this everywhere usage is shown so the
 * numbers match.
 */
export const formatStorageSize = (bytes?: number | null): string => {
  if (!bytes || bytes <= 0) return '0 MB';
  const gb = bytes / 1_000_000_000;
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  return `${Math.round(bytes / 1_000_000)} MB`;
};
