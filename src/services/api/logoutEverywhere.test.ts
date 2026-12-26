import { beforeEach, describe, expect, it, vi } from 'vitest';

const { store, client, clear } = vi.hoisted(() => {
  const store = new Map<string, string>();
  (globalThis as Record<string, unknown>).sessionStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
  return { store, client: { post: vi.fn(), clearAuthToken: vi.fn(), clearRefreshToken: vi.fn() }, clear: vi.fn() };
});
vi.mock('./client', () => ({ apiClient: client }));
vi.mock('../queryClient', () => ({ queryClient: { clear } }));

import { authService } from './auth';
import { wasLoggedOutEverywhere } from '../../utils/authFlow';

describe('logging out everywhere', () => {
  beforeEach(() => {
    store.clear();
    vi.clearAllMocks();
  });

  it('closes this login too, and the login page can say so', async () => {
    // A push from the backend may open the login page before the answer arrives
    client.post.mockImplementation(async () => expect(wasLoggedOutEverywhere()).toBe(true));
    await authService.logoutEverywhere();
    expect(client.post).toHaveBeenCalledWith('/api/v1/auth/logout-all');
    expect(client.clearAuthToken).toHaveBeenCalled();
    expect(client.clearRefreshToken).toHaveBeenCalled();
    expect(clear).toHaveBeenCalled();
    expect(wasLoggedOutEverywhere()).toBe(true);
  });

  it('keeps the user logged in when it fails', async () => {
    client.post.mockRejectedValue(new Error('offline'));
    await expect(authService.logoutEverywhere()).rejects.toThrow('offline');
    expect(client.clearAuthToken).not.toHaveBeenCalled();
    expect(client.clearRefreshToken).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
    expect(wasLoggedOutEverywhere()).toBe(false);
  });
});
