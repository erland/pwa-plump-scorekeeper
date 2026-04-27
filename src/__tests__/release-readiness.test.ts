import { describe, expect, it } from 'vitest';
import { messages } from '../localization/messages';
import {
  pwaAppName,
  pwaBackgroundColor,
  pwaDescription,
  pwaIcons,
  pwaShortName,
  pwaThemeColor,
} from '../pwa/pwaMetadata';

describe('release readiness metadata', () => {
  it('has production PWA metadata and app icons', () => {
    expect(pwaAppName).toBe('Plump Scorekeeper');
    expect(pwaShortName).toBe('Plump');
    expect(pwaDescription).toContain('Offline Plump');
    expect(pwaThemeColor).toMatch(/^#[0-9a-f]{6}$/i);
    expect(pwaBackgroundColor).toMatch(/^#[0-9a-f]{6}$/i);
    expect(pwaIcons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          src: '/icons/icon-192.png',
          sizes: '192x192',
          type: 'image/png',
        }),
        expect.objectContaining({
          src: '/icons/icon-512.png',
          sizes: '512x512',
          type: 'image/png',
        }),
      ]),
    );
  });

  it('keeps English and Swedish release-facing messages populated', () => {
    expect(messages.en.app.title).toBe('Plump Scorekeeper');
    expect(messages.en.emptyStates.noCompletedRounds).toBeTruthy();
    expect(messages.sv.app.title).toBe('Plump poängräknare');
    expect(messages.sv.emptyStates.noCompletedRounds).toContain('rundor');
  });
});
