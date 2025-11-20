import React from "react";
import { HiOutlineCog6Tooth, HiOutlineUser, HiOutlineBell, HiOutlinePaintBrush, HiOutlineShieldCheck, HiOutlineArrowRight } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";
import MainLayout from "../../Components/Layouts/MainLayout";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import "./Settings.css";

const Settings = () => {
  const navigate = useNavigate();
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('settings');

  const handleCardClick = (path: string) => {
    if (path) {
      navigate(path);
    }
  };

  return (
    <MainLayout>
      <div className="settings-page">
        {/* Header */}
        <div className="mb-4">
          <h1 className="mb-1 settings-page-title">
            <HiOutlineCog6Tooth className="me-2 settings-page-icon" />
            {t.title}
          </h1>
          <p className="settings-page-subtitle mb-0">{t.subtitle}</p>
        </div>

        {/* Settings Cards */}
        <div className="row g-4 mt-3">
          <div className="col-md-6">
            <div
              className="settings-card h-100"
              style={{
                cursor: "pointer",
                position: "relative"
              }}
              onClick={() => handleCardClick("/settings/account")}
            >
              <HiOutlineUser size={48} style={{ color: "#FFFFFF", marginBottom: "1.5rem" }} />
              <h3 style={{ color: "#FFFFFF", marginBottom: "1rem", fontWeight: "600" }}>{t.account}</h3>
              <p style={{ color: "#FFFFFF", margin: 0, fontSize: "1rem", lineHeight: "1.6", marginBottom: "1rem", opacity: 0.9 }}>
                {t.accountDesc}
              </p>
              <div className="d-flex align-items-center" style={{ color: "#FFFFFF", fontWeight: "500" }}>
                <span>Manage</span>
                <HiOutlineArrowRight className="ms-2" />
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div
              className="settings-card h-100"
              style={{
                cursor: "pointer"
              }}
            >
              <HiOutlineBell size={48} style={{ color: "#FFFFFF", marginBottom: "1.5rem" }} />
              <h3 style={{ color: "#FFFFFF", marginBottom: "1rem", fontWeight: "600" }}>{t.notifications}</h3>
              <p style={{ color: "#FFFFFF", margin: 0, fontSize: "1rem", lineHeight: "1.6", marginBottom: "1rem", opacity: 0.9 }}>
                {t.notificationsDesc}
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
              className="settings-card h-100"
              style={{
                cursor: "pointer"
              }}
            >
              <HiOutlinePaintBrush size={48} style={{ color: "#FFFFFF", marginBottom: "1.5rem" }} />
              <h3 style={{ color: "#FFFFFF", marginBottom: "1rem", fontWeight: "600" }}>{t.appearance}</h3>
              <p style={{ color: "#FFFFFF", margin: 0, fontSize: "1rem", lineHeight: "1.6", marginBottom: "1rem", opacity: 0.9 }}>
                {t.appearanceDesc}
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
              className="settings-card h-100"
              style={{
                cursor: "pointer"
              }}
            >
              <HiOutlineShieldCheck size={48} style={{ color: "#FFFFFF", marginBottom: "1.5rem" }} />
              <h3 style={{ color: "#FFFFFF", marginBottom: "1rem", fontWeight: "600" }}>{t.privacy}</h3>
              <p style={{ color: "#FFFFFF", margin: 0, fontSize: "1rem", lineHeight: "1.6", marginBottom: "1rem", opacity: 0.9 }}>
                {t.privacyDesc}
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
        </div>
      </div>
    </MainLayout>
  );
};

export default Settings;
