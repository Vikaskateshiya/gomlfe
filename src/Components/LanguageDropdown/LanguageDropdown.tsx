import { useState, useEffect, useRef } from "react";
import { FaGlobe, FaChevronDown } from "react-icons/fa";
import "./LanguageDropdown.css";

interface LanguageOption {
  code: string;
  label: string;
  flag: string;
  native: string;
}

interface LanguageDropdownProps {
  language: string;
  handleLanguageChange: (langCode: string) => void;
  disabled?: boolean;
}

const LanguageDropdown = ({ language, handleLanguageChange, disabled = false }: LanguageDropdownProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (dropdownRef.current && event.target instanceof Node && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Conversation languages for transcription (AWS Transcribe supported)
  const conversationLanguages: LanguageOption[] = [
    { code: "en-US", label: "English", flag: "🇺🇸", native: "English" },
    { code: "fr-CA", label: "Français (Canada)", flag: "🇨🇦", native: "Français canadien" },
    { code: "fr-FR", label: "Français (France)", flag: "🇫🇷", native: "Français" },
    { code: "ar-SA", label: "العربية (السعودية)", flag: "🇸🇦", native: "العربية السعودية" },
    { code: "ar-AE", label: "العربية (الإمارات)", flag: "🇦🇪", native: "العربية الإماراتية" },
    { code: "es-ES", label: "Español", flag: "🇪🇸", native: "Español" },
    { code: "de-DE", label: "Deutsch", flag: "🇩🇪", native: "Deutsch" },
    { code: "it-IT", label: "Italiano", flag: "🇮🇹", native: "Italiano" },
    { code: "pt-BR", label: "Português", flag: "🇧🇷", native: "Português" },
  ];

  const currentLanguage = conversationLanguages.find((lang: LanguageOption) => lang.code === language) || conversationLanguages[0];

  const handleLanguageSelect = (langCode: string): void => {
    handleLanguageChange(langCode);
    setIsOpen(false);
  };

  return (
    <div className="language-dropdown" ref={dropdownRef}>
      <button
        className={`language-dropdown-toggle ${isOpen ? 'open' : ''} ${disabled ? 'disabled' : ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label="Select conversation language"
      >
        <FaGlobe className="me-2" />
        <span className="language-text">
          {currentLanguage.flag} {currentLanguage.label}
        </span>
        <FaChevronDown className={`chevron ${isOpen ? 'rotated' : ''}`} />
      </button>
      
      {isOpen && !disabled && (
        <div className="language-dropdown-menu" role="listbox">
          {conversationLanguages.map((lang: LanguageOption) => (
            <button
              key={lang.code}
              className={`language-option ${language === lang.code ? 'active' : ''}`}
              onClick={() => handleLanguageSelect(lang.code)}
              role="option"
              aria-selected={language === lang.code}
              data-lang={lang.code}
            >
              <span className="language-flag">{lang.flag}</span>
              <span className="language-label">{lang.label}</span>
              {language === lang.code && <span className="checkmark">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageDropdown;
