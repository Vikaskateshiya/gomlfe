import { useTranslation } from "../../i18n/useTranslation";
import "./LandingFooter.css";

const LandingFooter = () => {
  const t = useTranslation('landingFooter') as {
    product: string;
    specialties: string;
    pricing: string;
    changelog: string;
    resources: string;
    help: string;
    blog: string;
    faqs: string;
    compliance: string;
    pipeda: string;
    hipaa: string;
    privacy: string;
    about: string;
    contact: string;
    terms: string;
    copyright: string;
  };

  return (
    <footer className="landing-footer">
      <div className="footer-content">
        <div className="footer-columns">
          <div className="footer-column">
            <h3 className="footer-column-title">{t.product}</h3>
            <ul className="footer-links-list">
              <li><a href="#features" className="footer-link">{t.specialties}</a></li>
              <li><a href="#pricing" className="footer-link">{t.pricing}</a></li>
              <li><a href="#changelog" className="footer-link">{t.changelog}</a></li>
            </ul>
          </div>
          <div className="footer-column">
            <h3 className="footer-column-title">{t.resources}</h3>
            <ul className="footer-links-list">
              <li><a href="#help" className="footer-link">{t.help}</a></li>
              <li><a href="#blog" className="footer-link">{t.blog}</a></li>
              <li><a href="#faqs" className="footer-link">{t.faqs}</a></li>
            </ul>
          </div>
          <div className="footer-column">
            <h3 className="footer-column-title">{t.compliance}</h3>
            <ul className="footer-links-list">
              <li><a href="#pipeda" className="footer-link">{t.pipeda}</a></li>
              <li><a href="#hipaa" className="footer-link">{t.hipaa}</a></li>
              <li><a href="#privacy" className="footer-link">{t.privacy}</a></li>
            </ul>
          </div>
          <div className="footer-column">
            <h3 className="footer-column-title">{t.about}</h3>
            <ul className="footer-links-list">
              <li><a href="#contact" className="footer-link">{t.contact}</a></li>
              <li><a href="#terms" className="footer-link">{t.terms}</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p className="footer-copyright">{t.copyright}</p>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
