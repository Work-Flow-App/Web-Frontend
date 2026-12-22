/**
 * After a deploy, the page files an open tab knows about are replaced, so opening a page
 * can fail to download its file. Reloading picks up the new version. To avoid a reload loop
 * when the file is really missing, this only reloads once per short window.
 */
const RELOAD_KEY = 'workfloow:reloaded-for-new-version';
const WINDOW_MS = 30_000;

const CHUNK_ERROR =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|Loading chunk .* failed/i;

export const isChunkLoadError = (error: unknown): boolean =>
  error instanceof Error && CHUNK_ERROR.test(error.message);

/** False only when the browser is sure there is no connection. */
export const isOffline = (): boolean => navigator.onLine === false;

/**
 * Reloads the page once. Returns false if it already reloaded recently, or if the user is
 * offline: reloading then would swap the app for the browser's "no internet" page.
 */
export const reloadForNewVersion = (): boolean => {
  if (isOffline()) return false;
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < WINDOW_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // Storage blocked: still reload, the browser stops a tight loop on its own
  }
  window.location.reload();
  return true;
};

/** Vite fires vite:preloadError when a page file fails to load. */
export const listenForNewVersion = () => {
  // The error is left to reach the error boundary, which shows a clear message meanwhile
  window.addEventListener('vite:preloadError', () => {
    reloadForNewVersion();
  });
};
