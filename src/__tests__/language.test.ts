import {
  DEFAULT_LANGUAGE,
  detectBrowserLanguage,
  detectLanguage,
  getSupportedLanguageFromTag,
} from '../localization/language';
import { getMessages } from '../localization/messages';

describe('language detection', () => {
  it.each(['sv', 'sv-SE', 'SV-se'])(
    'detects Swedish from browser language tag %s',
    (languageTag) => {
      expect(detectLanguage([languageTag])).toBe('sv');
    },
  );

  it('defaults to English for unsupported browser languages', () => {
    expect(detectLanguage(['fr-FR', 'de-DE'])).toBe(DEFAULT_LANGUAGE);
  });

  it('uses the first supported language preference', () => {
    expect(detectLanguage(['fr-FR', 'sv-SE', 'en-US'])).toBe('sv');
  });

  it('recognizes English language tags explicitly', () => {
    expect(getSupportedLanguageFromTag('en-GB')).toBe('en');
  });

  it('returns localized message catalogs for supported languages', () => {
    expect(getMessages('en').app.title).toBe('Plump Scorekeeper');
    expect(getMessages('sv').app.title).toBe('Plump poängräknare');
  });

  it('detects browser language preferences when navigator languages are available', () => {
    const originalLanguages = navigator.languages;

    Object.defineProperty(navigator, 'languages', {
      configurable: true,
      value: ['sv-SE', 'en-US'],
    });

    expect(detectBrowserLanguage()).toBe('sv');

    Object.defineProperty(navigator, 'languages', {
      configurable: true,
      value: originalLanguages,
    });
  });
});
