import { Modal } from "react-bootstrap";
import { FaQuestionCircle, FaBook, FaVideo, FaEnvelope } from "react-icons/fa";
import { useTranslation } from "../../i18n/useTranslation";
import "./HelpModal.css";

interface HelpModalProps {
  show: boolean;
  onHide: () => void;
}

const HelpModal = ({ show, onHide }: HelpModalProps) => {
  const t = useTranslation('helpModal') as {
    title: string;
    gettingStarted: string;
    gettingStartedDesc: string;
    documentation: string;
    documentationDesc: string;
    videoTutorials: string;
    videoTutorialsDesc: string;
    contactSupport: string;
    contactSupportDesc: string;
    comingSoon: string;
    close: string;
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg" className="help-modal">
      <Modal.Header closeButton style={{ backgroundColor: "#6F42C1", borderBottom: "1px solid #dee2e6" }}>
        <Modal.Title style={{ color: "white", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <FaQuestionCircle />
          {t.title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ padding: "2rem" }}>
        <div className="row g-4">
          <div className="col-md-6">
            <div
              className="help-card"
              style={{
                padding: "1.5rem",
                border: "1px solid #e9ecef",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                height: "100%"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#6F42C1";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e9ecef";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <FaBook size={32} style={{ color: "#0A0A23", marginBottom: "1rem" }} />
              <h5 style={{ color: "#0A0A23", marginBottom: "0.5rem" }}>{t.gettingStarted}</h5>
              <p style={{ color: "#6c757d", margin: 0, fontSize: "0.9rem", marginBottom: "0.75rem" }}>{t.gettingStartedDesc}</p>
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
              className="help-card"
              style={{
                padding: "1.5rem",
                border: "1px solid #e9ecef",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                height: "100%"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#6F42C1";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e9ecef";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <FaBook size={32} style={{ color: "#0A0A23", marginBottom: "1rem" }} />
              <h5 style={{ color: "#0A0A23", marginBottom: "0.5rem" }}>{t.documentation}</h5>
              <p style={{ color: "#6c757d", margin: 0, fontSize: "0.9rem", marginBottom: "0.75rem" }}>{t.documentationDesc}</p>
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
              className="help-card"
              style={{
                padding: "1.5rem",
                border: "1px solid #e9ecef",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                height: "100%"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#6F42C1";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e9ecef";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <FaVideo size={32} style={{ color: "#0A0A23", marginBottom: "1rem" }} />
              <h5 style={{ color: "#0A0A23", marginBottom: "0.5rem" }}>{t.videoTutorials}</h5>
              <p style={{ color: "#6c757d", margin: 0, fontSize: "0.9rem", marginBottom: "0.75rem" }}>{t.videoTutorialsDesc}</p>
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
              className="help-card"
              style={{
                padding: "1.5rem",
                border: "1px solid #e9ecef",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                height: "100%"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#6F42C1";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#e9ecef";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <FaEnvelope size={32} style={{ color: "#0A0A23", marginBottom: "1rem" }} />
              <h5 style={{ color: "#0A0A23", marginBottom: "0.5rem" }}>{t.contactSupport}</h5>
              <p style={{ color: "#6c757d", margin: 0, fontSize: "0.9rem", marginBottom: "0.75rem" }}>{t.contactSupportDesc}</p>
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
        </div>
      </Modal.Body>
      <Modal.Footer>
        <button className="btn btn-secondary" onClick={onHide}>
          {t.close}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default HelpModal;
