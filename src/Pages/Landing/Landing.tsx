import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaMicrophone, FaBrain, FaFileMedical, FaCheckCircle, FaUpload, FaChartLine } from "react-icons/fa";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import LandingHeader from "../../Components/LandingHeader/LandingHeader";
import LandingFooter from "../../Components/LandingFooter/LandingFooter";
import FAQ from "../../Components/FAQ/FAQ";
import UseCases from "../../Components/UseCases/UseCases";
// import SocialProof from "../../Components/SocialProof/SocialProof"; // Commented out until more clients
import ImpactMetrics from "../../Components/ImpactMetrics/ImpactMetrics";
import ComplianceBadges from "../../Components/ComplianceBadges/ComplianceBadges";
import Workflow from "../../Components/Workflow/Workflow";
import Testimonials from "../../Components/Testimonials/Testimonials";
import "./Landing.css";

const Landing = () => {
  const navigate = useNavigate();
  const { language } = useAppSelector((state) => state.language);
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const t = useTranslation('landing');

  useEffect(() => {
    // Redirect authenticated users to home
    if (isAuthenticated) {
      navigate("/home");
    }
  }, [isAuthenticated, navigate]);

  // Add structured data for SEO
  useEffect(() => {
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "Louna AI",
      "applicationCategory": "MedicalApplication",
      "operatingSystem": "Web",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      },
      "description": language === "en" 
        ? "AI-powered medical scribe for automated transcription and SOAP note generation. PIPEDA compliant, designed for Canadian healthcare."
        : "Scribe médical alimenté par l'IA pour la transcription automatisée et la génération de notes SOAP. Conforme PIPEDA, conçu pour les soins de santé canadiens.",
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.8"
      }
    };

    const organizationData = {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Louna AI",
      "url": "https://louna.ai",
      "logo": "https://louna.ai/favicon.svg",
      "description": language === "en"
        ? "AI-powered medical documentation platform"
        : "Plateforme de documentation médicale alimentée par l'IA"
    };

    const medicalBusinessData = {
      "@context": "https://schema.org",
      "@type": "MedicalBusiness",
      "name": "Louna AI",
      "medicalSpecialty": ["General Practice", "Podiatry", "Dental Hygiene"],
      "areaServed": "Canada"
    };

    const faqData = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": language === "en" ? "What is Louna AI?" : "Qu'est-ce que Louna AI?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": language === "en"
              ? "Louna AI is an AI-powered medical scribe that automatically transcribes medical conversations and generates structured SOAP (Subjective, Objective, Assessment, Plan) notes. It helps healthcare professionals save time on documentation while maintaining accuracy and HIPAA compliance."
              : "Louna AI est un scribe médical alimenté par l'IA qui transcrit automatiquement les conversations médicales et génère des notes SOAP (Subjective, Objectif, Évaluation, Plan) structurées. Il aide les professionnels de la santé à gagner du temps sur la documentation tout en maintenant la précision et la conformité HIPAA."
          }
        },
        {
          "@type": "Question",
          "name": language === "en" ? "Is Louna HIPAA compliant?" : "Louna est-il conforme à la HIPAA?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": language === "en"
              ? "Yes, Louna AI is fully HIPAA compliant. We implement industry-standard security measures, encryption, and access controls to ensure all patient data is protected according to HIPAA regulations."
              : "Oui, Louna AI est entièrement conforme à la HIPAA. Nous mettons en œuvre des mesures de sécurité, un chiffrement et des contrôles d'accès de niveau industriel pour garantir que toutes les données des patients sont protégées conformément aux réglementations HIPAA."
          }
        },
        {
          "@type": "Question",
          "name": language === "en" ? "Which medical specialties are supported?" : "Quelles spécialités médicales sont prises en charge?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": language === "en"
              ? "Louna AI currently supports General Practice, Podiatry, and Dental Hygiene. Our AI can adapt to different medical specialties and documentation requirements."
              : "Louna AI prend actuellement en charge la médecine générale, la podiatrie et l'hygiène dentaire. Notre IA peut s'adapter à différentes spécialités médicales et exigences de documentation."
          }
        }
      ]
    };

    const howToData = {
      "@context": "https://schema.org",
      "@type": "HowTo",
      "name": language === "en" ? "How to Use Louna AI for Medical Documentation" : "Comment utiliser Louna AI pour la documentation médicale",
      "description": language === "en"
        ? "Learn how to transform patient visits into structured SOAP notes using Louna AI"
        : "Apprenez à transformer les visites de patients en notes SOAP structurées en utilisant Louna AI",
      "step": [
        {
          "@type": "HowToStep",
          "name": language === "en" ? "Record or Upload Audio" : "Enregistrer ou télécharger l'audio",
          "text": language === "en"
            ? "Start a recording session or upload existing audio files from patient consultations."
            : "Démarrez une session d'enregistrement ou téléchargez des fichiers audio existants provenant de consultations de patients."
        },
        {
          "@type": "HowToStep",
          "name": language === "en" ? "AI Processing" : "Traitement par IA",
          "text": language === "en"
            ? "Our AI transcribes the conversation and analyzes clinical content using advanced medical language models."
            : "Notre IA transcrit la conversation et analyse le contenu clinique à l'aide de modèles de langage médical avancés."
        },
        {
          "@type": "HowToStep",
          "name": language === "en" ? "Generate SOAP Notes" : "Générer les notes SOAP",
          "text": language === "en"
            ? "Review and edit the automatically generated SOAP notes, then export or save to your patient records."
            : "Examinez et modifiez les notes SOAP générées automatiquement, puis exportez ou enregistrez dans les dossiers de vos patients."
        }
      ]
    };

    // Remove existing structured data scripts
    const existingScripts = document.querySelectorAll('script[type="application/ld+json"]');
    existingScripts.forEach(script => script.remove());

    // Add new structured data
    const addStructuredData = (data: any, id: string) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = id;
      script.text = JSON.stringify(data);
      document.head.appendChild(script);
    };

    addStructuredData(structuredData, "software-application-schema");
    addStructuredData(organizationData, "organization-schema");
    addStructuredData(medicalBusinessData, "medical-business-schema");
    addStructuredData(faqData, "faq-schema");
    addStructuredData(howToData, "howto-schema");

    return () => {
      // Cleanup on unmount
      const scripts = document.querySelectorAll('script[type="application/ld+json"]');
      scripts.forEach(script => script.remove());
    };
  }, [language]);

  return (
    <div className="landing-page">
      <LandingHeader />
      <main>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-container">
            <div className="hero-content">
              <h1 className="hero-title">{t.heroTitle}</h1>
              <p className="hero-subtitle">{t.heroSubtitle}</p>
              <div className="hero-cta">
                <button
                  className="cta-primary"
                  onClick={() => navigate("/register")}
                  aria-label={t.getStarted}
                >
                  {t.getStarted}
                </button>
                <button
                  className="cta-secondary"
                  onClick={() => navigate("/login")}
                  aria-label={t.login}
                >
                  {t.login}
                </button>
              </div>
            </div>
            <div className="hero-image-container">
              <div className="hero-image-wrapper">
                <img 
                  src="/hero-clinician.jpg" 
                  alt="Healthcare Professional with Tablet"  
                  className="hero-image"
                  onError={(e) => {
                    // Fallback if image doesn't exist - show placeholder
                    const img = e.target as HTMLImageElement;
                    img.style.display = 'none';
                    const placeholder = img.parentElement?.querySelector('.hero-image-placeholder') as HTMLElement;
                    if (placeholder) {
                      placeholder.style.display = 'flex';
                    }
                  }}
                />
                <div className="hero-image-placeholder" style={{ display: 'none' }}>
                  <div className="placeholder-icon">👨‍⚕️</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Social Proof Section - Commented out until more clients */}
        {/* <SocialProof /> */}

        {/* Impact Metrics Section */}
        <ImpactMetrics />

        {/* Compliance Badges Section */}
        <ComplianceBadges />

        {/* Features Section */}
        <section id="features" className="features-section">
          <div className="features-container">
            <h2 className="section-title">{t.featuresTitle}</h2>
            <p className="section-subtitle">{t.featuresSubtitle}</p>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">
                  <FaMicrophone />
                </div>
                <h3 className="feature-title">{t.feature1Title}</h3>
                <p className="feature-description">{t.feature1Desc}</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <FaBrain />
                </div>
                <h3 className="feature-title">{t.feature2Title}</h3>
                <p className="feature-description">{t.feature2Desc}</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <FaFileMedical />
                </div>
                <h3 className="feature-title">{t.feature3Title}</h3>
                <p className="feature-description">{t.feature3Desc}</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <FaCheckCircle />
                </div>
                <h3 className="feature-title">{t.feature4Title}</h3>
                <p className="feature-description">{t.feature4Desc}</p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="how-it-works-section">
          <div className="how-it-works-container">
            <h2 className="section-title">{t.howItWorksTitle}</h2>
            <p className="section-subtitle">{t.howItWorksSubtitle}</p>
            <div className="steps-container">
              <div className="step-card">
                <div className="step-number">1</div>
                <div className="step-icon">
                  <FaUpload />
                </div>
                <h3 className="step-title">{t.step1Title}</h3>
                <p className="step-description">{t.step1Desc}</p>
              </div>
              <div className="step-arrow">→</div>
              <div className="step-card">
                <div className="step-number">2</div>
                <div className="step-icon">
                  <FaBrain />
                </div>
                <h3 className="step-title">{t.step2Title}</h3>
                <p className="step-description">{t.step2Desc}</p>
              </div>
              <div className="step-arrow">→</div>
              <div className="step-card">
                <div className="step-number">3</div>
                <div className="step-icon">
                  <FaChartLine />
                </div>
                <h3 className="step-title">{t.step3Title}</h3>
                <p className="step-description">{t.step3Desc}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <Workflow />

        {/* Use Cases Section */}
        <UseCases />

        {/* Testimonials Section */}
        <Testimonials />

        {/* FAQ Section */}
        <FAQ />

        {/* Final CTA Section */}
        <section className="cta-section">
          <div className="cta-container">
            <h2 className="cta-title">
              {language === "en" 
                ? "Get time back. Move care forward." 
                : "Reprenez votre temps. Faites avancer les soins."}
            </h2>
            <p className="cta-text">
              {language === "en"
                ? "Your AI scribe capturing notes, summaries, and follow-ups as you go. By your side while care flows."
                : "Votre scribe IA capturant les notes, résumés et suivis au fur et à mesure. À vos côtés pendant que les soins se déroulent."}
            </p>
            <button
              className="cta-primary-large"
              onClick={() => navigate("/register")}
              aria-label={t.getStarted}
            >
              {t.getStarted}
            </button>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
};

export default Landing;

