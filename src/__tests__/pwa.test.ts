import {
  pwaAppName,
  pwaBackgroundColor,
  pwaDescription,
  pwaIcons,
  pwaShortName,
  pwaThemeColor,
} from '../pwa/pwaMetadata';

describe('PWA metadata', () => {
  it('uses installable app metadata and maskable icons', () => {
    expect(pwaAppName).toBe('Plump Scorekeeper');
    expect(pwaShortName).toBe('Plump');
    expect(pwaDescription).toContain('Offline');
    expect(pwaThemeColor).toMatch(/^#[0-9a-f]{6}$/i);
    expect(pwaBackgroundColor).toMatch(/^#[0-9a-f]{6}$/i);

    expect(pwaIcons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          src: '/icons/icon-192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: expect.stringContaining('maskable'),
        }),
        expect.objectContaining({
          src: '/icons/icon-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: expect.stringContaining('maskable'),
        }),
      ]),
    );
  });
});
