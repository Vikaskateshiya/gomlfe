import React from "react";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import "./SocialProof.css";

const SocialProof = () => {
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('socialProof');

  // Placeholder logos - replace with actual client logos
  const logos = [
    { name: "Canadian Healthcare Provider 1", placeholder: "CHP1" },
    { name: "Canadian Healthcare Provider 2", placeholder: "CHP2" },
    { name: "Canadian Healthcare Provider 3", placeholder: "CHP3" },
    { name: "Canadian Healthcare Provider 4", placeholder: "CHP4" },
    { name: "Canadian Healthcare Provider 5", placeholder: "CHP5" },
    { name: "Canadian Healthcare Provider 6", placeholder: "CHP6" },
  ];

  return (
    <section className="social-proof-section">
      <div className="social-proof-container">
        <h2 className="social-proof-title">{t.title}</h2>
        <p className="social-proof-subtitle">{t.subtitle}</p>
        <div className="logos-grid">
          {logos.map((logo, index) => (
            <div key={index} className="logo-item">
              <div className="logo-placeholder">{logo.placeholder}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SocialProof;

