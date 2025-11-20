import { useTranslation } from "../../i18n/useTranslation";
import "./ComplianceBadges.css";

interface Badge {
  name: string;
  description: string;
  highlight?: boolean;
}

const ComplianceBadges = () => {
  const t = useTranslation('complianceBadges') as {
    title: string;
    subtitle: string;
    badges: Badge[];
    learnMore: string;
  };

  return (
    <section id="compliance" className="compliance-badges-section">
      <div className="compliance-badges-container">
        <h2 className="compliance-badges-title">{t.title}</h2>
        <p className="compliance-badges-subtitle">{t.subtitle}</p>
        <div className="badges-grid">
          {t.badges.map((badge: Badge, index: number) => (
            <div
              key={index}
              className={`badge-item ${badge.highlight ? "badge-highlight" : ""}`}
            >
              <div className="badge-icon">
                {badge.highlight ? "✓" : "✓"}
              </div>
              <div className="badge-content">
                <div className="badge-name">{badge.name}</div>
                <div className="badge-description">{badge.description}</div>
              </div>
            </div>
          ))}
        </div>
        <a href="#compliance" className="compliance-link">
          {t.learnMore}
        </a>
      </div>
    </section>
  );
};

export default ComplianceBadges;
