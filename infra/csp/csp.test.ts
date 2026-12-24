import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { addCspMeta, buildCsp, inlineScriptHashes } from './csp';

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

  it('falls back to same-origin only when the API URL is missing', () => {
    expect(buildCsp({ apiBaseUrl: undefined, scriptHashes: [] })).not.toContain('__');
  });
});

describe('addCspMeta', () => {
  it('puts the policy first in head, before any script', () => {
    const out = addCspMeta(html, "default-src 'self'");
    expect(out.indexOf('http-equiv="Content-Security-Policy"')).toBeLessThan(out.indexOf('<script'));
    expect(out.indexOf('http-equiv')).toBeGreaterThan(out.indexOf('<head>'));
  });
});
