import { useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import "./FAQ.css";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ = () => {
  const t = useTranslation('faq') as { title: string; questions: FAQItem[] };
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleQuestion = (index: number): void => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="faq-section">
      <div className="faq-container">
        <h2 className="faq-title">{t.title}</h2>
        <div className="faq-list">
          {t.questions.map((item: FAQItem, index: number) => (
            <div key={index} className="faq-item">
              <button
                className="faq-question"
                onClick={() => toggleQuestion(index)}
                aria-expanded={openIndex === index}
              >
                <span>{item.question}</span>
                {openIndex === index ? (
                  <FaChevronUp className="faq-icon" />
                ) : (
                  <FaChevronDown className="faq-icon" />
                )}
              </button>
              {openIndex === index && (
                <div className="faq-answer">
                  <p>{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
