import React, { useState } from "react";
import { FaArrowLeft, FaEnvelope, FaPaperPlane } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { Form, Button } from "react-bootstrap";
import { toast } from "react-toastify";
import MainLayout from "../../Components/Layouts/MainLayout";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import SupportApi from "../../Service/SupportApi";
import "./ContactSupport.css";

const ContactSupport = () => {
  const navigate = useNavigate();
  const { language } = useAppSelector((state) => state.language);
  const { user } = useAppSelector((state) => state.auth);
  const t = useTranslation('contactSupport');

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<{
    subject: string;
    message: string;
    priority: string;
  }>({
    subject: "",
    message: "",
    priority: "normal"
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [charCount, setCharCount] = useState(0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Update character count for message
    if (name === "message") {
      setCharCount(value.length);
    }

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Subject validation
    if (!formData.subject.trim()) {
      newErrors.subject = t.errors.subjectRequired;
    } else if (formData.subject.length > 200) {
      newErrors.subject = t.errors.subjectTooLong;
    }

    // Message validation
    if (!formData.message.trim()) {
      newErrors.message = t.errors.messageRequired;
    } else if (formData.message.trim().length < 10) {
      newErrors.message = t.errors.messageTooShort;
    } else if (formData.message.length > 2000) {
      newErrors.message = t.errors.messageTooLong;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await SupportApi.submitSupportRequest(
        formData.subject,
        formData.message,
        formData.priority as "normal" | "low" | "high" | "urgent"
      );

      toast.success(t.successMessage, {
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true
      });

      // Navigate back to help page after successful submission
      setTimeout(() => {
        navigate("/help");
      }, 1500);

    } catch (error) {
      console.error("Error submitting support request:", error);
      toast.error((error as Error).message || t.errorMessage, {
        autoClose: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="contact-support-page">
        {/* Header */}
        <div className="d-flex align-items-center mb-4">
          <button
            className="btn btn-link p-0 me-3 contact-support-back-btn"
            onClick={() => navigate("/help")}
            style={{ textDecoration: "none" }}
          >
            <FaArrowLeft size={20} />
          </button>
          <div>
            <h1 className="mb-1 contact-support-title">
              <FaEnvelope className="me-2 contact-support-icon" />
              {t.title}
            </h1>
            <p className="contact-support-subtitle mb-0">{t.subtitle}</p>
          </div>
        </div>

        {/* User Information Card */}
        <div
          className="user-info-card mb-4"
          style={{
            backgroundColor: "#F8F6EE",
            border: "1px solid #e9ecef",
            borderRadius: "12px",
            padding: "1.5rem"
          }}
        >
          <h5 style={{ color: "#0A0A23", marginBottom: "1rem", fontWeight: "600" }}>
            {t.yourInfo}
          </h5>
          <div className="row">
            <div className="col-md-6 mb-3">
              <strong style={{ color: "#666", fontSize: "0.9rem" }}>{t.name}:</strong>
              <div style={{ color: "#0A0A23", marginTop: "0.25rem" }}>{user?.full_name || "—"}</div>
            </div>
            <div className="col-md-6 mb-3">
              <strong style={{ color: "#666", fontSize: "0.9rem" }}>{t.email}:</strong>
              <div style={{ color: "#0A0A23", marginTop: "0.25rem" }}>{user?.email || "—"}</div>
            </div>
            <div className="col-12">
              <strong style={{ color: "#666", fontSize: "0.9rem" }}>{t.organization}:</strong>
              <div style={{ color: "#0A0A23", marginTop: "0.25rem" }}>
                {user?.organization_name || "Platform Admin"}
              </div>
            </div>
          </div>
        </div>

        {/* Support Request Form */}
        <div
          className="support-form-card"
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e9ecef",
            borderRadius: "12px",
            padding: "2rem"
          }}
        >
          <h5 style={{ color: "#0A0A23", marginBottom: "1.5rem", fontWeight: "600" }}>
            {t.requestDetails}
          </h5>

          <Form onSubmit={handleSubmit}>
            {/* Subject Field */}
            <Form.Group className="mb-4">
              <Form.Label style={{ color: "#0A0A23", fontWeight: "500" }}>
                {t.subject} <span style={{ color: "#dc3545" }}>*</span>
              </Form.Label>
              <Form.Control
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder={t.subjectPlaceholder}
                isInvalid={!!errors.subject}
                maxLength={200}
                style={{
                  borderColor: errors.subject ? "#dc3545" : "#e9ecef",
                  borderRadius: "8px",
                  padding: "0.75rem"
                }}
              />
              <Form.Control.Feedback type="invalid">
                {errors.subject}
              </Form.Control.Feedback>
            </Form.Group>

            {/* Priority Field */}
            <Form.Group className="mb-4">
              <Form.Label style={{ color: "#0A0A23", fontWeight: "500" }}>
                {t.priority}
              </Form.Label>
              <Form.Select
                name="priority"
                value={formData.priority}
                onChange={handleInputChange}
                style={{
                  borderColor: "#e9ecef",
                  borderRadius: "8px",
                  padding: "0.75rem"
                }}
              >
                <option value="low">{t.priorityLow}</option>
                <option value="normal">{t.priorityNormal}</option>
                <option value="high">{t.priorityHigh}</option>
                <option value="urgent">{t.priorityUrgent}</option>
              </Form.Select>
            </Form.Group>

            {/* Message Field */}
            <Form.Group className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Form.Label style={{ color: "#0A0A23", fontWeight: "500", marginBottom: 0 }}>
                  {t.message} <span style={{ color: "#dc3545" }}>*</span>
                </Form.Label>
                <small style={{ color: charCount > 2000 ? "#dc3545" : "#6c757d" }}>
                  {2000 - charCount} {t.charactersRemaining}
                </small>
              </div>
              <Form.Control
                as="textarea"
                rows={8}
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder={t.messagePlaceholder}
                isInvalid={!!errors.message}
                maxLength={2000}
                style={{
                  borderColor: errors.message ? "#dc3545" : "#e9ecef",
                  borderRadius: "8px",
                  padding: "0.75rem",
                  resize: "vertical"
                }}
              />
              <Form.Control.Feedback type="invalid">
                {errors.message}
              </Form.Control.Feedback>
            </Form.Group>

            {/* Submit Button */}
            <div className="d-flex justify-content-end gap-3">
              <Button
                variant="outline-secondary"
                onClick={() => navigate("/help")}
                disabled={loading}
                style={{
                  borderRadius: "8px",
                  padding: "0.75rem 1.5rem",
                  fontWeight: "500"
                }}
              >
                {t.backToHelp}
              </Button>
              <Button
                type="submit"
                disabled={loading}
                style={{
                  backgroundColor: "#6F42C1",
                  border: "none",
                  borderRadius: "8px",
                  padding: "0.75rem 1.5rem",
                  fontWeight: "500",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem"
                }}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    {t.submitting}
                  </>
                ) : (
                  <>
                    <FaPaperPlane />
                    {t.submitButton}
                  </>
                )}
              </Button>
            </div>
          </Form>
        </div>
      </div>
    </MainLayout>
  );
};

export default ContactSupport;
