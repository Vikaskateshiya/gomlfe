import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { setLanguage } from "../../store/slices/languageSlice";
import { useTranslation } from "../../i18n/useTranslation";
import "./LandingHeader.css";

const LandingHeader = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('landingHeader') as {
    features: string;
    howItWorks: string;
    specialties: string;
    compliance: string;
    login: string;
    signUp: string;
  };
  const [showLangDropdown, setShowLangDropdown] = useState<boolean>(false);

  const scrollToSection = (sectionId: string): void => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header className="landing-header">
      <nav className="landing-nav">
        <div className="nav-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <h1 className="brand-logo">louna</h1>
        </div>

        <div className="nav-links">
          <button
            className="nav-link"
            onClick={() => scrollToSection("features")}
            aria-label={t.features}
          >
            {t.features}
          </button>
          <button
            className="nav-link"
            onClick={() => scrollToSection("how-it-works")}
            aria-label={t.howItWorks}
          >
            {t.howItWorks}
          </button>
          <button
            className="nav-link"
            onClick={() => scrollToSection("specialties")}
            aria-label={t.specialties}
          >
            {t.specialties}
          </button>
          <button
            className="nav-link"
            onClick={() => scrollToSection("compliance")}
            aria-label={t.compliance}
          >
            {t.compliance}
          </button>
        </div>

        <div className="nav-actions">
          <div className="language-selector">
            <button
              className="lang-btn"
              onClick={() => setShowLangDropdown(!showLangDropdown)}
              aria-label="Select language"
            >
              {language === "en" ? "🇨🇦 EN" : "🇨🇦 FR"}
              <span className="dropdown-arrow">▼</span>
            </button>
            {showLangDropdown && (
              <ul className="lang-dropdown">
                <li>
                  <button
                    className={`lang-option ${language === "en" ? "active" : ""}`}
                    onClick={() => {
                      dispatch(setLanguage("en"));
                      setShowLangDropdown(false);
                    }}
                  >
                    English
                  </button>
                </li>
                <li>
                  <button
                    className={`lang-option ${language === "fr" ? "active" : ""}`}
                    onClick={() => {
                      dispatch(setLanguage("fr"));
                      setShowLangDropdown(false);
                    }}
                  >
                    Français
                  </button>
                </li>
              </ul>
            )}
          </div>

          <button
            className="btn-secondary"
            onClick={() => navigate("/login")}
            aria-label={t.login}
          >
            {t.login}
          </button>
          <button
            className="btn-primary"
            onClick={() => navigate("/register")}
            aria-label={t.signUp}
          >
            {t.signUp}
          </button>
        </div>
      </nav>
    </header>
  );
};

export default LandingHeader;
