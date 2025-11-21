import React from "react";
import { FaStethoscope, FaTooth, FaUserMd } from "react-icons/fa";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import "./UseCases.css";

const UseCases = () => {
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('useCases');

  // Icons need to be defined in component since they can't be in JSON
  const useCases = [
    {
      icon: <FaStethoscope />,
      title: t.cases[0].title,
      description: t.cases[0].description,
    },
    {
      icon: <FaUserMd />,
      title: t.cases[1].title,
      description: t.cases[1].description,
    },
    {
      icon: <FaTooth />,
      title: t.cases[2].title,
      description: t.cases[2].description,
    },
  ];

  return (
    <section id="specialties" className="use-cases-section">
      <div className="use-cases-container">
        <h2 className="use-cases-title">{t.title}</h2>
        <p className="use-cases-subtitle">{t.subtitle}</p>
        <div className="use-cases-grid">
          {useCases.map((useCase, index) => (
            <div key={index} className="use-case-card">
              <div className="use-case-icon">{useCase.icon}</div>
              <h3 className="use-case-title">{useCase.title}</h3>
              <p className="use-case-description">{useCase.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UseCases;

