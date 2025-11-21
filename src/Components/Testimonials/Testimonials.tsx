import React, { useState } from "react";
import { FaQuoteLeft, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import "./Testimonials.css";

const Testimonials = () => {
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('testimonials');
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Safely get testimonials array with fallback
  const testimonials = (t && Array.isArray(t.testimonials)) ? t.testimonials : [];
  const currentTestimonial = testimonials[currentIndex] || testimonials[0];

  // If no testimonials, don't render
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="testimonials-section">
      <div className="testimonials-container">
        <h2 className="testimonials-title">{t.title}</h2>
        <div className="testimonial-card">
          <div className="testimonial-quote-icon">
            <FaQuoteLeft />
          </div>
          <blockquote className="testimonial-quote">
            {currentTestimonial.quote}
          </blockquote>
          <div className="testimonial-author">
            <div className="author-avatar">
              {currentTestimonial.author.charAt(0)}
            </div>
            <div className="author-info">
              <div className="author-name">{currentTestimonial.author}</div>
              <div className="author-role">{currentTestimonial.role}</div>
              <div className="author-organization">{currentTestimonial.organization}</div>
              <div className="author-location">{currentTestimonial.location}</div>
            </div>
          </div>
          <div className="testimonial-controls">
            <button
              className="testimonial-nav-btn"
              onClick={prevTestimonial}
              aria-label="Previous testimonial"
            >
              <FaChevronLeft />
            </button>
            <div className="testimonial-dots">
              {testimonials.map((_: any, index: number) => (
                <button
                  key={index}
                  className={`testimonial-dot ${index === currentIndex ? "active" : ""}`}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
            <button
              className="testimonial-nav-btn"
              onClick={nextTestimonial}
              aria-label="Next testimonial"
            >
              <FaChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;

