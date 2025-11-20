import React from "react";
import { HiOutlineQuestionMarkCircle, HiOutlineBookOpen, HiOutlineVideoCamera, HiOutlineEnvelope, HiOutlineArrowRight } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";
import MainLayout from "../../Components/Layouts/MainLayout";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import "./Help.css";

const Help = () => {
  const navigate = useNavigate();
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('help');

  return (
    <MainLayout>
      <div className="help-page">
        {/* Header */}
        <div className="d-flex align-items-center mb-4">
          <div>
            <h1 className="mb-1 help-page-title">
              <HiOutlineQuestionMarkCircle className="me-2 help-page-icon" />
              {t.title}
            </h1>
            <p className="help-page-subtitle mb-0">{t.subtitle}</p>
          </div>
        </div>

        {/* Help Cards */}
        <div className="row g-4 mt-3">
          <div className="col-md-6">
            <div
              className="help-card h-100"
              style={{
                padding: "2rem",
                border: "1px solid #e9ecef",
                borderRadius: "12px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                backgroundColor: "#4395AD",
                height: "100%"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#6F42C1";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e9ecef";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <HiOutlineBookOpen size={48} style={{ color: "#FFFFFF", marginBottom: "1.5rem" }} />
              <h3 style={{ color: "#FFFFFF", marginBottom: "1rem", fontWeight: "600" }}>{t.gettingStarted}</h3>
              <p style={{ color: "#FFFFFF", margin: 0, fontSize: "1rem", lineHeight: "1.6", marginBottom: "1rem", opacity: 0.9 }}>
                {t.gettingStartedDesc}
              </p>
              <span
                className="badge"
                style={{
                  backgroundColor: "#ffc107",
                  color: "#000",
                  fontWeight: "600",
                  padding: "0.5rem 1rem",
                  borderRadius: "6px"
                }}
              >
                {t.comingSoon}
              </span>
            </div>
          </div>
          <div className="col-md-6">
            <div
              className="help-card h-100"
              style={{
                padding: "2rem",
                border: "1px solid #e9ecef",
                borderRadius: "12px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                backgroundColor: "#4395AD",
                height: "100%"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#6F42C1";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e9ecef";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <HiOutlineBookOpen size={48} style={{ color: "#FFFFFF", marginBottom: "1.5rem" }} />
              <h3 style={{ color: "#FFFFFF", marginBottom: "1rem", fontWeight: "600" }}>{t.documentation}</h3>
              <p style={{ color: "#FFFFFF", margin: 0, fontSize: "1rem", lineHeight: "1.6", marginBottom: "1rem", opacity: 0.9 }}>
                {t.documentationDesc}
              </p>
              <span
                className="badge"
                style={{
                  backgroundColor: "#ffc107",
                  color: "#000",
                  fontWeight: "600",
                  padding: "0.5rem 1rem",
                  borderRadius: "6px"
                }}
              >
                {t.comingSoon}
              </span>
            </div>
          </div>
          <div className="col-md-6">
            <div
              className="help-card h-100"
              style={{
                padding: "2rem",
                border: "1px solid #e9ecef",
                borderRadius: "12px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                backgroundColor: "#4395AD",
                height: "100%"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#6F42C1";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e9ecef";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <HiOutlineVideoCamera size={48} style={{ color: "#FFFFFF", marginBottom: "1.5rem" }} />
              <h3 style={{ color: "#FFFFFF", marginBottom: "1rem", fontWeight: "600" }}>{t.videoTutorials}</h3>
              <p style={{ color: "#FFFFFF", margin: 0, fontSize: "1rem", lineHeight: "1.6", marginBottom: "1rem", opacity: 0.9 }}>
                {t.videoTutorialsDesc}
              </p>
              <span
                className="badge"
                style={{
                  backgroundColor: "#ffc107",
                  color: "#000",
                  fontWeight: "600",
                  padding: "0.5rem 1rem",
                  borderRadius: "6px"
                }}
              >
                {t.comingSoon}
              </span>
            </div>
          </div>
          <div className="col-md-6">
            <div
              className="help-card h-100"
              style={{
                padding: "2rem",
                border: "1px solid #e9ecef",
                borderRadius: "12px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                backgroundColor: "#4395AD",
                height: "100%",
                position: "relative"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#6F42C1";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e9ecef";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.transform = "translateY(0)";
              }}
              onClick={() => navigate("/help/contact")}
            >
              <HiOutlineEnvelope size={48} style={{ color: "#FFFFFF", marginBottom: "1.5rem" }} />
              <h3 style={{ color: "#FFFFFF", marginBottom: "1rem", fontWeight: "600" }}>{t.contactSupport}</h3>
              <p style={{ color: "#FFFFFF", margin: 0, fontSize: "1rem", lineHeight: "1.6", marginBottom: "1rem", opacity: 0.9 }}>
                {t.contactSupportDesc}
              </p>
              <div className="d-flex align-items-center" style={{ color: "#FFFFFF", fontWeight: "500" }}>
                <span>{t.contactUs}</span>
                <HiOutlineArrowRight className="ms-2" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Help;

