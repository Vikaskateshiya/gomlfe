import { useEffect, useState, useRef } from "react";
import { useTranslation } from "../../i18n/useTranslation";
import "./ImpactMetrics.css";

interface Metric {
  value: string;
  label: string;
  description: string;
}

const ImpactMetrics = () => {
  const t = useTranslation('impactMetrics') as {
    title: string;
    subtitle: string;
    metrics: Metric[];
  };
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Animation handled by CSS
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  return (
    <section className="impact-metrics-section" ref={sectionRef}>
      <div className="impact-metrics-container">
        <h2 className="impact-metrics-title">{t.title}</h2>
        <p className="impact-metrics-subtitle">{t.subtitle}</p>
        <div className="metrics-grid">
          {t.metrics.map((metric: Metric, index: number) => (
            <div key={index} className="metric-card">
              <div className="metric-value">{metric.value}</div>
              <div className="metric-label">{metric.label}</div>
              <div className="metric-description">{metric.description}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ImpactMetrics;
