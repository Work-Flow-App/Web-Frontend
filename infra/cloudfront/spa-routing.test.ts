import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

// The function file is plain CloudFront JS with no exports; evaluate it to reach its globals.
const code = readFileSync(new URL('./spa-routing.js', import.meta.url), 'utf8');
const { handler, ROUTES } = new Function(`${code}; return { handler, ROUTES };`)() as {
  handler: (event: { request: { uri: string } }) => { uri: string };
  ROUTES: string[];
};

const servedUri = (uri: string) => handler({ request: { uri } }).uri;

const appRoutes = [
  ...readFileSync(new URL('../../src/App.tsx', import.meta.url), 'utf8').matchAll(/<Route\s[^>]*path="([^"]+)"/g),
]
  .map((match) => match[1])
  .filter((path) => path !== '*');

describe('spa-routing CloudFront function', () => {
  it('lists exactly the routes in App.tsx', () => {
    expect(appRoutes.length).toBeGreaterThan(40);
    expect([...ROUTES].sort()).toEqual([...new Set(appRoutes)].sort());
  });

  it('serves index.html for every app route, with sample IDs filled in', () => {
    for (const route of ROUTES) {
      const path = route.replace(/:[A-Za-z]+/g, '42');
      expect(servedUri(path), path).toBe('/index.html');
    }
  });

  it('serves index.html for app routes with a trailing slash', () => {
    expect(servedUri('/login/')).toBe('/index.html');
    expect(servedUri('/login//')).toBe('/index.html');
    expect(servedUri('/company/jobs/68/details/')).toBe('/index.html');
  });

  it('needs a value for every route parameter', () => {
    expect(servedUri('/public/company/abc/my-company')).toBe('/index.html');
    expect(servedUri('/company/jobs//details')).toBe('/company/jobs//details');
  });

  it('uses no regular expressions, which CloudFront limits per request', () => {
    const codeWithoutComments = code.replace(/^\s*\/\/.*$/gm, '');
    expect(codeWithoutComments).not.toMatch(/RegExp|\.test\(|\.match\(|\.replace\(|\.search\(|\/[^/\s*]+\/[gimsuy]*[,);]/);
  });

  it('passes files through to S3, so a missing one is a 404', () => {
    expect(servedUri('/assets/index-abc123.js')).toBe('/assets/index-abc123.js');
    expect(servedUri('/assets/does-not-exist.js')).toBe('/assets/does-not-exist.js');
    expect(servedUri('/robots.txt')).toBe('/robots.txt');
    expect(servedUri('/.env')).toBe('/.env');
    expect(servedUri('/index.html')).toBe('/index.html');
  });

  it('passes unknown pages through, so they get the 404 page and status', () => {
    expect(servedUri('/this-page-does-not-exist')).toBe('/this-page-does-not-exist');
    expect(servedUri('/company/jobs/68')).toBe('/company/jobs/68');
    expect(servedUri('/company/jobs/68/details/extra')).toBe('/company/jobs/68/details/extra');
    expect(servedUri('/wp-admin')).toBe('/wp-admin');
  });
});
