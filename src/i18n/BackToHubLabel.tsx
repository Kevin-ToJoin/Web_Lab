import { useI18n } from './LanguageContext';

// Translated "Back to Hub" text for the per-app headers. Kept as a tiny
// component so the app files only swap the literal text and change nothing else.
export function BackToHubLabel() {
  const { t } = useI18n();
  return <>{t('nav.backToHub')}</>;
}
