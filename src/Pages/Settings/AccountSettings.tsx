import React from "react";
import { FaArrowLeft, FaUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import MainLayout from "../../Components/Layouts/MainLayout";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "../../i18n/useTranslation";
import UserProfileSettings from "../../Components/UserProfileSettings/UserProfileSettings";
import "./AccountSettings.css";

const AccountSettings = () => {
  const navigate = useNavigate();
  const { language } = useAppSelector((state) => state.language);
  const t = useTranslation('accountSettings');

  return (
    <MainLayout>
      <div className="account-settings-page">
        {/* Header */}
        <div className="d-flex align-items-center mb-4">
          <button
            className="btn btn-link p-0 me-3 account-settings-back-btn"
            onClick={() => navigate("/settings")}
            aria-label={t.backToSettings}
          >
            <FaArrowLeft size={20} />
          </button>
          <div>
            <h1 className="mb-1 account-settings-title">
              <FaUser className="me-2 account-settings-icon" />
              {t.title}
            </h1>
            <p className="account-settings-subtitle mb-0">{t.subtitle}</p>
          </div>
        </div>

        {/* Account Settings Content - Two Individual Cards */}
        <UserProfileSettings />
      </div>
    </MainLayout>
  );
};

export default AccountSettings;

