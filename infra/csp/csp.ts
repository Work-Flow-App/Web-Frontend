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

/** The APIs the in-app environment switcher (src/config/env.ts) can point a deployed build at. */
const KNOWN_API_HOSTS = ['api.dev2.workfloow.app', 'api.workfloow.app'];

function apiHost(apiBaseUrl: string | undefined): string {
  try {
    if (apiBaseUrl) return new URL(apiBaseUrl).host;
  } catch {
    // fall through
  }
  // Without it the policy would block every API call, and nothing would say why.
  throw new Error(`CSP: VITE_API_BASE_URL must be a full URL at build time (got ${JSON.stringify(apiBaseUrl)})`);
}

export function buildCsp({ apiBaseUrl, scriptHashes }: { apiBaseUrl: string | undefined; scriptHashes: string[] }): string {
  const apiHosts = [...new Set([apiHost(apiBaseUrl), ...KNOWN_API_HOSTS])];
  const apiSources = apiHosts.flatMap((host) => [`https://${host}`, `wss://${host}`]);
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      ...scriptHashes,
      'https://cdn.firstpromoter.com',
      'https://accounts.google.com',
      // Google Maps JS. Exact hosts only: a *.googleapis.com wildcard would include storage.googleapis.com,
      // where anyone can host a script. connect-src keeps the wildcards; it cannot run code.
      'https://maps.googleapis.com',
      'https://maps.gstatic.com',
      'https://*.paddle.com',
    ],
    'style-src': [
      "'self'",
      "'unsafe-inline'",
      'https://fonts.googleapis.com',
      'https://accounts.google.com',
      'https://*.paddle.com',
    ],
    'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
    'img-src': ["'self'", 'data:', 'blob:', 'https:'],
    'connect-src': [
      "'self'",
      ...apiSources,
      'https://*.amazonaws.com',
      'https://*.googleapis.com',
      'https://*.gstatic.com',
      'https://*.google.com',
      'https://accounts.google.com',
      'https://*.paddle.com',
      'https://api.tomtom.com',
      'https://nominatim.openstreetmap.org',
      'https://*.firstpromoter.com',
    ],
    // S3: the file viewer shows PDFs from presigned URLs in an iframe.
    'frame-src': ['https://accounts.google.com', 'https://*.google.com', 'https://*.paddle.com', 'https://*.amazonaws.com', 'blob:'],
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
  if (!/<head>/i.test(html)) throw new Error('CSP: index.html has no plain <head> tag to put the policy in');
  return html.replace(/<head>/i, (head) => `${head}\n    ${meta}`);
}

/** Build only: the dev server injects its own inline scripts for HMR. */
export function cspPlugin(apiBaseUrl: string | undefined): Plugin {
  return {
    name: 'workfloow-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        // Only the app's index.html: Storybook builds iframe.html with this same config.
        if (!/(^|[\\/])index\.html$/.test(ctx.filename)) return html;
        return addCspMeta(html, buildCsp({ apiBaseUrl, scriptHashes: inlineScriptHashes(html) }));
      },
    },
  };
}
