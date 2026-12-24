import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';

/**
 * Content-Security-Policy for the built app, written into index.html as a <meta> tag.
 *
 * CloudFront's Free plan only allows AWS's managed headers policies, so the CSP cannot be sent as a
 * header (see infra/cloudfront/README.md). A <meta> CSP is enforced the same way for everything below
 * it, except frame-ancestors, which X-Frame-Options from the managed policy already covers.
 *
 * Inline scripts are allowed only by their SHA-256, computed from the built HTML, so a script
 * injected into the page does not run.
 */

const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;

export function inlineScriptHashes(html: string): string[] {
  return [...html.matchAll(INLINE_SCRIPT)]
    .map((m) => m[1])
    .filter((body) => body.trim().length > 0)
    .map((body) => `'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
}

function apiHost(apiBaseUrl: string | undefined): string | null {
  if (!apiBaseUrl) return null;
  try {
    return new URL(apiBaseUrl).host;
  } catch {
    return null;
  }
}

export function buildCsp({ apiBaseUrl, scriptHashes }: { apiBaseUrl: string | undefined; scriptHashes: string[] }): string {
  const api = apiHost(apiBaseUrl);
  const apiSources = api ? [`https://${api}`, `wss://${api}`] : [];
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      ...scriptHashes,
      'https://cdn.firstpromoter.com',
      'https://accounts.google.com',
      'https://maps.googleapis.com',
      'https://*.paddle.com',
    ],
    'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://accounts.google.com'],
    'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
    'img-src': ["'self'", 'data:', 'blob:', 'https:'],
    'connect-src': [
      "'self'",
      ...apiSources,
      'https://*.amazonaws.com',
      'https://*.googleapis.com',
      'https://accounts.google.com',
      'https://*.paddle.com',
      'https://api.tomtom.com',
      'https://nominatim.openstreetmap.org',
      'https://*.firstpromoter.com',
    ],
    'frame-src': ['https://accounts.google.com', 'https://*.paddle.com'],
    'worker-src': ["'self'", 'blob:'],
    'form-action': ["'self'"],
    'base-uri': ["'self'"],
    'object-src': ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(' ')}`)
    .join('; ');
}

export function addCspMeta(html: string, csp: string): string {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${csp.replace(/"/g, '&quot;')}" />`;
  return html.replace(/<head>/i, `<head>\n    ${meta}`);
}

/** Build only: the dev server injects its own inline scripts for HMR. */
export function cspPlugin(apiBaseUrl: string | undefined): Plugin {
  return {
    name: 'workfloow-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return addCspMeta(html, buildCsp({ apiBaseUrl, scriptHashes: inlineScriptHashes(html) }));
      },
    },
  };
}
