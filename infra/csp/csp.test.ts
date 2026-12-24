import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { addCspMeta, buildCsp, cspPlugin, inlineScriptHashes } from './csp';

const sha = (s: string) => `'sha256-${createHash('sha256').update(s, 'utf8').digest('base64')}'`;

const html = `<!doctype html><html><head>
<meta charset="UTF-8" />
<script>
  fpr("init");
</script>
<script src="https://cdn.firstpromoter.com/fpr.js" async></script>
<script type="module" crossorigin src="/assets/index-abc.js"></script>
</head><body><div id="root"></div></body></html>`;

describe('inlineScriptHashes', () => {
  it('hashes only inline scripts, byte for byte', () => {
    expect(inlineScriptHashes(html)).toEqual([sha('\n  fpr("init");\n')]);
  });
});

describe('buildCsp', () => {
  const csp = buildCsp({ apiBaseUrl: 'https://api.dev2.workfloow.app/api/v1', scriptHashes: ["'sha256-x'"] });
  const directive = (name: string) => csp.split('; ').find((d) => d.startsWith(name + ' ')) ?? '';

  it('allows inline scripts only by hash', () => {
    expect(directive('script-src')).toContain("'sha256-x'");
    expect(directive('script-src')).not.toContain('unsafe-inline');
  });

  it('lets the app reach its API over https and the notification socket', () => {
    expect(directive('connect-src')).toContain('https://api.dev2.workfloow.app');
    expect(directive('connect-src')).toContain('wss://api.dev2.workfloow.app');
  });

  it('keeps the third parties the app loads', () => {
    expect(directive('script-src')).toContain('https://*.paddle.com');
    expect(directive('script-src')).toContain('https://accounts.google.com');
    expect(directive('script-src')).toContain('https://maps.googleapis.com');
    expect(directive('frame-src')).toContain('https://*.paddle.com');
    expect(csp).toContain("object-src 'none'");
  });

  it('fails the build when the API URL is missing, instead of shipping a policy that blocks every call', () => {
    expect(() => buildCsp({ apiBaseUrl: undefined, scriptHashes: [] })).toThrow(/VITE_API_BASE_URL/);
    expect(() => buildCsp({ apiBaseUrl: 'not a url', scriptHashes: [] })).toThrow(/VITE_API_BASE_URL/);
  });

  it('keeps the in-app API switcher working: dev and prod APIs are always allowed', () => {
    for (const host of ['api.dev2.workfloow.app', 'api.workfloow.app']) {
      expect(directive('connect-src')).toContain(`https://${host}`);
      expect(directive('connect-src')).toContain(`wss://${host}`);
    }
  });

  it('allows no Google wildcard for scripts: storage.googleapis.com serves anyone\'s files', () => {
    expect(directive('script-src')).not.toMatch(/\*\.(googleapis|gstatic|google)\.com/);
  });

  it('lets the file viewer show S3 PDFs in a frame', () => {
    expect(directive('frame-src')).toContain('https://*.amazonaws.com');
  });

  it('covers what Google Maps and Paddle checkout load', () => {
    expect(directive('script-src')).toContain('https://maps.gstatic.com');
    expect(directive('connect-src')).toContain('https://*.gstatic.com');
    expect(directive('frame-src')).toContain('https://*.google.com');
    expect(directive('style-src')).toContain('https://*.paddle.com');
  });
});

describe('addCspMeta', () => {
  it('fails loudly when there is no plain <head> to put the policy in', () => {
    expect(() => addCspMeta('<html><head lang="en"></head></html>', "default-src 'self'")).toThrow(/<head>/);
  });

  it('does not treat $ in the policy as a replacement pattern', () => {
    expect(addCspMeta('<head></head>', "x $& y")).toContain('x $&amp; y'.replace('&amp;', '&'));
  });

  it('puts the policy first in head, before any script', () => {
    const out = addCspMeta(html, "default-src 'self'");
    expect(out.indexOf('http-equiv="Content-Security-Policy"')).toBeLessThan(out.indexOf('<script'));
    expect(out.indexOf('http-equiv')).toBeGreaterThan(out.indexOf('<head>'));
  });
});

describe('cspPlugin', () => {
  type Handler = (html: string, ctx: { filename: string }) => string;
  const handler = (cspPlugin('https://api.dev2.workfloow.app/api/v1').transformIndexHtml as { handler: Handler }).handler;

  it('adds the policy to the app index.html', () => {
    expect(handler(html, { filename: '/repo/index.html' })).toContain('Content-Security-Policy');
  });

  it('leaves other HTML entry points alone (Storybook iframe.html)', () => {
    expect(handler(html, { filename: '/repo/node_modules/@storybook/builder-vite/input/iframe.html' })).toBe(html);
  });
});
