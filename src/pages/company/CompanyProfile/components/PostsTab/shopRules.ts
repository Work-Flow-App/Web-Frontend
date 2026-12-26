import type { CompanyPostResponse } from '../../../../../services/api';

/** What the server takes in one go */
export const MOST_BYTES = 15 * 1024 * 1024;
/** "0.4", "12" */
export const megabytes = (bytes: number) => {
  const size = bytes / (1024 * 1024);
  return size < 10 ? String(Math.max(0.1, Math.round(size * 10) / 10)) : String(Math.ceil(size));
};

export const sortOut = (posts: CompanyPostResponse[], kind?: number) => {
  const inKind = kind === undefined ? posts : posts.filter(({ groupId }) => groupId === kind);
  return { shown: inKind.filter(({ isPublic }) => isPublic), kept: inKind.filter(({ isPublic }) => !isPublic) };
};

export const windowSays = ({ open, onPlan, shown }: { open: boolean; onPlan: boolean; shown: number }) =>
  !onPlan ? 'Customers can see it on the Professional plan' : !open ? 'Closed. Customers see nothing' : shown ? `Customers see ${shown} ${shown === 1 ? 'thing' : 'things'}` : 'Open, with nothing in it yet';
