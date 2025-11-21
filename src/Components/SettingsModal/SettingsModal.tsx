import React from "react";
import { Modal } from "react-bootstrap";
import { FaCog, FaUser, FaBell, FaPalette, FaShieldAlt } from "react-icons/fa";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import "./SettingsModal.css";

interface SettingsModalProps {
  show: boolean;
  onHide: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ show, onHide }) => {
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('settingsModal');

  return (
    <Modal show={show} onHide={onHide} centered size="lg" className="settings-modal">
      <Modal.Header closeButton style={{ backgroundColor: "#6F42C1", borderBottom: "1px solid #dee2e6" }}>
        <Modal.Title style={{ color: "white", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <FaCog />
          {t.title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ padding: "2rem" }}>
        <div className="row g-4">
          <div className="col-md-6">
            <div
              className="settings-card"
              style={{
                padding: "1.5rem",
                border: "1px solid #e9ecef",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                height: "100%",
                opacity: 0.6
              }}
            >
              <FaUser size={32} style={{ color: "#0A0A23", marginBottom: "1rem" }} />
              <h5 style={{ color: "#0A0A23", marginBottom: "0.5rem" }}>{t.account}</h5>
              <p style={{ color: "#6c757d", margin: 0, fontSize: "0.9rem" }}>{t.accountDesc}</p>
              <small style={{ color: "#ffc107", fontWeight: "600" }}>{t.comingSoon}</small>
            </div>
          </div>
          <div className="col-md-6">
            <div
              className="settings-card"
              style={{
                padding: "1.5rem",
                border: "1px solid #e9ecef",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                height: "100%",
                opacity: 0.6
              }}
            >
              <FaBell size={32} style={{ color: "#0A0A23", marginBottom: "1rem" }} />
              <h5 style={{ color: "#0A0A23", marginBottom: "0.5rem" }}>{t.notifications}</h5>
              <p style={{ color: "#6c757d", margin: 0, fontSize: "0.9rem" }}>{t.notificationsDesc}</p>
              <small style={{ color: "#ffc107", fontWeight: "600" }}>{t.comingSoon}</small>
            </div>
          </div>
          <div className="col-md-6">
            <div
              className="settings-card"
              style={{
                padding: "1.5rem",
                border: "1px solid #e9ecef",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                height: "100%",
                opacity: 0.6
              }}
            >
              <FaPalette size={32} style={{ color: "#0A0A23", marginBottom: "1rem" }} />
              <h5 style={{ color: "#0A0A23", marginBottom: "0.5rem" }}>{t.appearance}</h5>
              <p style={{ color: "#6c757d", margin: 0, fontSize: "0.9rem" }}>{t.appearanceDesc}</p>
              <small style={{ color: "#ffc107", fontWeight: "600" }}>{t.comingSoon}</small>
            </div>
          </div>
          <div className="col-md-6">
            <div
              className="settings-card"
              style={{
                padding: "1.5rem",
                border: "1px solid #e9ecef",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                height: "100%",
                opacity: 0.6
              }}
            >
              <FaShieldAlt size={32} style={{ color: "#0A0A23", marginBottom: "1rem" }} />
              <h5 style={{ color: "#0A0A23", marginBottom: "0.5rem" }}>{t.privacy}</h5>
              <p style={{ color: "#6c757d", margin: 0, fontSize: "0.9rem" }}>{t.privacyDesc}</p>
              <small style={{ color: "#ffc107", fontWeight: "600" }}>{t.comingSoon}</small>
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

export default SettingsModal;

