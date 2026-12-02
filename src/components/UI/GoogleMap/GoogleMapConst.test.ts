import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  DIRECTIONS_POLYLINE_OPTIONS,
  DIRECTIONS_RENDERER_OPTIONS,
  ROUTE_ENDPOINT_PIN,
  STATUS_COLORS,
  WORKER_MARKER_COLOR,
  getDirectionsErrorMessage,
  getMarkerPin,
} from './GoogleMapConst';

describe('getMarkerPin', () => {
  it('colours job pins by status, larger when in progress', () => {
    expect(getMarkerPin('COMPLETED', false)).toEqual({ color: STATUS_COLORS.COMPLETED, scale: 1.7 });
    expect(getMarkerPin('IN_PROGRESS', true)).toEqual({ color: STATUS_COLORS.IN_PROGRESS, scale: 2.2 });
  });

  it('uses grey for an unknown status and the worker colour for workers', () => {
    expect(getMarkerPin('ON_HOLD', false)?.color).toBe('#9e9e9e');
    expect(getMarkerPin(undefined, false, true)).toEqual({ color: WORKER_MARKER_COLOR, scale: 1.7 });
  });

  it("leaves plain locations to Google's default pin", () => {
    expect(getMarkerPin(undefined, false)).toBeUndefined();
  });
});

describe('getDirectionsErrorMessage', () => {
  it('says there is no route instead of asking to retry', () => {
    expect(getDirectionsErrorMessage('ZERO_RESULTS')).toBe('No driving route from your current location to this job.');
  });

  it('explains an address Google cannot find', () => {
    expect(getDirectionsErrorMessage('NOT_FOUND')).toBe("Couldn't find your location or the job's address on the map.");
  });

  it('suggests retrying only for other failures', () => {
    expect(getDirectionsErrorMessage('UNKNOWN_ERROR')).toBe('Could not calculate route. Please try again.');
  });
});

describe('route endpoints', () => {
  it('turns off the renderer markers, which use the deprecated google.maps.Marker', () => {
    expect(DIRECTIONS_RENDERER_OPTIONS.suppressMarkers).toBe(true);
  });

  it('draws the A and B pins in the route colour', () => {
    expect(ROUTE_ENDPOINT_PIN.color).toBe(DIRECTIONS_POLYLINE_OPTIONS.strokeColor);
  });
});

describe('deprecated google.maps.Marker', () => {
  const srcDir = path.resolve(__dirname, '../../..');

  it('is not used anywhere in src', { timeout: 30_000 }, () => {
    const offenders = (readdirSync(srcDir, { recursive: true }) as string[])
      .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
      .filter((file) => {
        const code = readFileSync(path.join(srcDir, file), 'utf8');
        if (!code.includes('google.maps.Marker') && !code.includes('@react-google-maps/api')) return false;
        return (
          /new\s+google\.maps\.Marker\s*\(/.test(code) ||
          /import\s*\{[^}]*\bMarker(F|Clusterer|ClustererF)?\b[^}]*\}\s*from\s*['"]@react-google-maps\/api['"]/.test(code)
        );
      });
    expect(offenders).toEqual([]);
  });
});
