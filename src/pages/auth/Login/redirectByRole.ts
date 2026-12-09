import type { NavigateFunction } from 'react-router-dom';

export function redirectByRole(role: string | null, navigate: NavigateFunction, redirectTo?: string | null): void {
  // e.g. the Upgrade button in a trial email, opened while logged out
  if (redirectTo) {
    navigate(redirectTo);
  } else if (role === 'ROLE_COMPANY' || role === 'COMPANY') {
    navigate('/company');
  } else if (role === 'ROLE_WORKER' || role === 'WORKER') {
    navigate('/worker');
  } else {
    navigate('/company');
  }
}
