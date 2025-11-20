import React, { useState } from "react";
import { HiOutlineEnvelope, HiOutlineLockClosed, HiOutlineKey } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAppSelector } from "../../store/hooks";
import { PasswordInput, PasswordRequirements } from "../../Components/Password";
import {
  requestPasswordReset,
  verifyOTPAndReset,
} from "../../Service/AuthService";
import { useTranslation } from "../../i18n/useTranslation";
import "./ForgotPassword.css";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { language } = useAppSelector((state) => state.language);
  const { theme } = useAppSelector((state) => state.theme);
  const t = useTranslation("forgotPassword");

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email) {
      toast.warn(t.enterEmailFirst);
      return;
    }

    setLoading(true);
    try {
      const result = await requestPasswordReset(email, language);
      if (result.success) {
        toast.success(t.codeSent);
        setStep(2);
      } else {
        toast.error(result.error || t.errorOccurred);
      }
    } catch {
      toast.error(t.errorOccurred);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!otpCode || !newPassword) {
      toast.warn(t.enterOtpAndPassword);
      return;
    }

    setLoading(true);
    try {
      const result = await verifyOTPAndReset(email, otpCode, newPassword);
      if (result.success) {
        toast.success(t.passwordReset);
        setTimeout(() => navigate("/login"), 1500);
      } else {
        toast.error(result.error || t.invalidOtp);
      }
    } catch {
      toast.error(t.errorOccurred);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid min-vh-100 d-flex flex-column forgot-password-page-container">
      <div className="d-flex justify-content-center align-items-center flex-grow-1">
        <div className="card forgot-card p-5" style={{ maxWidth: "500px", width: "100%", borderRadius: "15px", position: "relative" }}>
          <div className="text-center mb-4">
            <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
              <img
                src={
                  theme === "dark"
                    ? "/logos/LounaAI-Logos-Final-TransparentBackground/Dark-Logo.png"
                    : "/logos/LounaAI-Logos-Final-TransparentBackground/Light-Logo.png"
                }
                alt="Louna AI Logo"
                style={{
                  height: "120px",
                  width: "auto",
                  objectFit: "contain",
                  maxWidth: "200px",
                }}
              />
            </div>
            <p
              className="forgot-password-tagline mb-3"
              style={{
                fontSize: "0.875rem",
                fontWeight: "400",
                letterSpacing: "0.3px",
                lineHeight: "1.5",
              }}
            >
              {t.tagline || "by patient7"}
            </p>
            <h2 className="h4 forgot-password-title">{t.title}</h2>
          </div>

          {step === 1 ? (
            <form className="mt-4" onSubmit={handleSendCode}>
              <div className="mb-3">
                <label className="form-label fw-bold">{t.email}</label>

                <div className="input-group">
                  <span className="input-group-text forgot-password-icon">
                    <HiOutlineEnvelope />
                  </span>
                  <input
                    type="email"
                    className="form-control"
                    placeholder={t.enterEmail}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="d-grid">
                <button
                  type="submit"
                  className="btn btn-primary fw-bold"
                  disabled={!email || loading}
                >
                  {loading ? t.sendingCode : t.sendCode}
                </button>
              </div>
            </form>
          ) : (
            <form className="mt-4" onSubmit={handleResetPassword}>
              {/* OTP FIELD */}
              <div className="mb-3">
                <label className="form-label fw-bold">{t.otpCode}</label>

                <div className="input-group">
                  <span className="input-group-text forgot-password-icon">
                    <HiOutlineKey />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder={t.enterOtp}
                    value={otpCode}
                    onChange={(e) =>
                      setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    maxLength={6}
                    disabled={loading}
                    style={{
                      letterSpacing: "0.5rem",
                      fontSize: "1.2rem",
                      textAlign: "center",
                    }}
                  />
                </div>
              </div>

              {/* PASSWORD FIELD */}
              <div className="mb-3">
                <label className="form-label fw-bold">{t.newPassword}</label>

                <PasswordInput
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  name="newPassword"
                  placeholder={t.enterNewPassword}
                  required
                  disabled={loading}
                  icon={<HiOutlineLockClosed className="forgot-password-icon" />}
                />

                {newPassword && (
                  <PasswordRequirements
                    password={newPassword}
                    language={language}
                  />
                )}
              </div>

              <div className="d-grid">
                <button
                  type="submit"
                  className="btn btn-primary fw-bold"
                  disabled={!otpCode || !newPassword || loading}
                >
                  {loading ? t.resetting : t.resetPassword}
                </button>
              </div>
            </form>
          )}

          <div className="text-center mt-4">
            <button
              type="button"
              className="btn btn-link forgot-password-link"
              onClick={() => navigate("/login")}
            >
              {t.backToLogin}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
