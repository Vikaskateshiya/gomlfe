import React from "react";
import { FaHistory, FaCalendarAlt, FaMicrophone, FaFileMedical, FaPaperPlane, FaCheckCircle } from "react-icons/fa";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import "./Workflow.css";

const Workflow = () => {
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('workflow');

  const workflowSteps = [
    {
      icon: <FaHistory />,
      title: t.before.title,
      items: t.before.items,
    },
    {
      icon: <FaMicrophone />,
      title: t.during.title,
      items: t.during.items,
    },
    {
      icon: <FaPaperPlane />,
      title: t.after.title,
      items: t.after.items,
    },
  ];

  return (
    <section className="workflow-section">
      <div className="workflow-container">
        <h2 className="workflow-title">{t.title}</h2>
        <p className="workflow-subtitle">{t.subtitle}</p>
        <p className="workflow-description">{t.description}</p>
        <div className="workflow-steps">
          {workflowSteps.map((step, index) => (
            <div key={index} className="workflow-step">
              <div className="step-icon-wrapper">
                {step.icon}
              </div>
              <h3 className="step-title">{step.title}</h3>
              <ul className="step-items">
                {step.items.map((item: string, itemIndex: number) => (
                  <li key={itemIndex} className="step-item">
                    <FaCheckCircle className="item-check" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Workflow;

