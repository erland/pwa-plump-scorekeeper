export type SupportedLanguage = 'en' | 'sv';

export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

export const SUPPORTED_LANGUAGES: readonly SupportedLanguage[] = ['en', 'sv'];

function normalizeLanguageTag(languageTag: string): string {
  return languageTag.trim().toLowerCase();
}

export function getSupportedLanguageFromTag(
  languageTag: string | null | undefined,
): SupportedLanguage | null {
  if (!languageTag) {
    return null;
  }

  const normalized = normalizeLanguageTag(languageTag);
  if (!normalized) {
    return null;
  }

  const primaryLanguage = normalized.split('-')[0];

  if (primaryLanguage === 'sv') {
    return 'sv';
  }

  if (primaryLanguage === 'en') {
    return 'en';
  }

  return null;
}

export function detectLanguage(
  preferredLanguages: readonly string[] = [],
): SupportedLanguage {
  for (const languageTag of preferredLanguages) {
    const supportedLanguage = getSupportedLanguageFromTag(languageTag);

    if (supportedLanguage) {
      return supportedLanguage;
    }
  }

  return DEFAULT_LANGUAGE;
}

export function getBrowserLanguagePreferences(): string[] {
  if (typeof navigator === 'undefined') {
    return [];
  }

  if (Array.isArray(navigator.languages) && navigator.languages.length > 0) {
    return [...navigator.languages];
  }

  return navigator.language ? [navigator.language] : [];
}

export function detectBrowserLanguage(): SupportedLanguage {
  return detectLanguage(getBrowserLanguagePreferences());
}
