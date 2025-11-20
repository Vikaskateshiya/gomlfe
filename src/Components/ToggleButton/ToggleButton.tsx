import React from "react";
import "./ToggleButton.css"; // we'll add some styles here

interface LanguageToggleProps {
  language: string;
  handleLanguageChange: (lang: string) => void;
  disabled?: boolean;
}

const LanguageToggle: React.FC<LanguageToggleProps> = ({ language, handleLanguageChange, disabled = false }) => {
  return (
    <div className="language-toggle">
      <div
        className={`toggle-slider ${language === "en" ? "left" : "right"}`}
      ></div>
      <button
        className={`toggle-btn ${language === "en" ? "active" : ""}`}
        onClick={() => handleLanguageChange("en")}
        disabled={disabled}
      >
        EN
      </button>
      <button
        className={`toggle-btn ${language === "fr" ? "active" : ""}`}
        onClick={() => handleLanguageChange("fr")}
        disabled={disabled}
      >
        FR
      </button>
    </div>
  );
};

export default LanguageToggle;
