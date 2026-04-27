import { useMemo, useState } from 'react';
import {
  detectBrowserLanguage,
  type SupportedLanguage,
} from './language';
import { getMessages } from './messages';

export function useMessages(preferredLanguage?: SupportedLanguage) {
  const [detectedLanguage] = useState<SupportedLanguage>(() =>
    preferredLanguage ?? detectBrowserLanguage(),
  );

  return useMemo(
    () => ({
      language: detectedLanguage,
      messages: getMessages(detectedLanguage),
    }),
    [detectedLanguage],
  );
}
