import { useEffect, useRef } from 'react';
import './PasswordRequirements.css';

interface PasswordRequirementsProps {
  password: string;
  language?: 'en' | 'fr';
  show?: boolean;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

interface Requirement {
  id: string;
  test: (pwd: string) => boolean;
  labelEn: string;
  labelFr: string;
}

const PasswordRequirements = ({ password, language = 'en', show = true, inputRef }: PasswordRequirementsProps) => {
  const tooltipRef = useRef<HTMLDivElement>(null);

  const requirements: Requirement[] = [
    {
      id: 'length',
      test: (pwd: string) => pwd.length >= 8,
      labelEn: 'At least 8 characters',
      labelFr: 'Au moins 8 caractères'
    },
    {
      id: 'uppercase',
      test: (pwd: string) => /[A-Z]/.test(pwd),
      labelEn: 'One uppercase letter (A-Z)',
      labelFr: 'Une lettre majuscule (A-Z)'
    },
    {
      id: 'lowercase',
      test: (pwd: string) => /[a-z]/.test(pwd),
      labelEn: 'One lowercase letter (a-z)',
      labelFr: 'Une lettre minuscule (a-z)'
    },
    {
      id: 'digit',
      test: (pwd: string) => /\d/.test(pwd),
      labelEn: 'One number (0-9)',
      labelFr: 'Un chiffre (0-9)'
    },
    {
      id: 'special',
      test: (pwd: string) => /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(pwd),
      labelEn: 'One special character (!@#$%...)',
      labelFr: 'Un caractère spécial (!@#$%...)'
    }
  ];

  useEffect(() => {
    if (show && inputRef && tooltipRef.current && inputRef.current) {
      const inputRect = inputRef.current.getBoundingClientRect();
      const tooltip = tooltipRef.current;
      
      tooltip.style.top = `${inputRect.top + window.scrollY}px`;
      tooltip.style.left = `${inputRect.right + window.scrollX + 16}px`;
    }
  }, [show, inputRef, password]);

  if (!show) return null;

  // If no inputRef provided, render as inline (for ForgotPassword page)
  if (!inputRef) {
    return (
      <div className="password-requirements" style={{ marginTop: '12px' }}>
        <div className="requirements-title">
          {language === 'fr' ? 'Exigences du mot de passe :' : 'Password requirements:'}
        </div>
        <ul className="requirements-list">
          {requirements.map((req) => {
            const isMet = password ? req.test(password) : false;
            return (
              <li
                key={req.id}
                className={`requirement-item ${isMet ? 'met' : 'unmet'}`}
              >
                <span className="requirement-icon">
                  {isMet ? '✓' : '○'}
                </span>
                <span className="requirement-text">
                  {language === 'fr' ? req.labelFr : req.labelEn}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  return (
    <div className="password-requirements-tooltip" ref={tooltipRef}>
      <div className="requirements-title">
        {language === 'fr' ? 'Exigences du mot de passe :' : 'Password requirements:'}
      </div>
      <ul className="requirements-list">
        {requirements.map((req) => {
          const isMet = password ? req.test(password) : false;
          return (
            <li
              key={req.id}
              className={`requirement-item ${isMet ? 'met' : 'unmet'}`}
            >
              <span className="requirement-icon">
                {isMet ? '✓' : '○'}
              </span>
              <span className="requirement-text">
                {language === 'fr' ? req.labelFr : req.labelEn}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default PasswordRequirements;

