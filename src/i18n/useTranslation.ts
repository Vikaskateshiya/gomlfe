import { useAppSelector } from '../store/hooks';
import enTranslations from './locales/en.json';
import frTranslations from './locales/fr.json';

const translations = {
  en: enTranslations,
  fr: frTranslations,
};

type TranslationKey = keyof typeof enTranslations;

/**
 * Custom hook to access translations
 * @param namespace - The namespace (component/page name) to get translations from
 * @returns Translation object for the current language and namespace
 * 
 * @example
 * const t = useTranslation('login');
 * <button>{t.login}</button>
 */
export const useTranslation = (namespace: string): Record<string, any> => {
  const language = useAppSelector((state) => state.language.language);
  
  // Map language codes: 'en' -> 'en', 'fr' -> 'fr'
  const lang = language === 'fr' ? 'fr' : 'en';
  
  // Get translations for current language
  const langTranslations = translations[lang] || translations.en;
  
  // Get namespace translations, fallback to empty object if namespace doesn't exist
  const namespaceTranslations = (langTranslations as Record<string, any>)[namespace] || {};
  
  return namespaceTranslations;
};

/**
 * Get translation by key path
 * @param namespace - The namespace (component/page name)
 * @param key - The translation key (supports dot notation for nested keys)
 * @param language - Optional language override ('en' or 'fr')
 * @returns Translated string or the key if not found
 * 
 * @example
 * const text = getTranslation('login', 'login'); // Returns "Login" or "Connexion"
 * const nested = getTranslation('contactSupport', 'errors.subjectRequired'); // Returns nested value
 */
export const getTranslation = (
  namespace: string,
  key: string,
  language: 'en' | 'fr' | null = null
): string => {
  // If language not provided, try to get from Redux store (but this won't work outside React components)
  // For use outside components, language must be provided
  const lang = language || 'en';
  
  const langTranslations = translations[lang] || translations.en;
  const namespaceTranslations = (langTranslations as Record<string, any>)[namespace] || {};
  
  // Support dot notation for nested keys (e.g., 'errors.subjectRequired')
  const keys = key.split('.');
  let value: any = namespaceTranslations;
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return key; // Return key if translation not found
    }
  }
  
  return typeof value === 'string' ? value : key;
};

export default useTranslation;

