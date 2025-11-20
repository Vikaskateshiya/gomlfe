import React, { useState, useEffect, useRef } from "react";
import {
  HiOutlineLockClosed,
  HiOutlineEnvelope,
  HiOutlineUser,
  HiOutlineBuildingOffice,
  HiOutlineGlobeAlt,
} from "react-icons/hi2";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { registerUser } from "../../store/slices/authSlice";
import { setLanguage } from "../../store/slices/languageSlice";
import { PasswordInput, PasswordRequirements } from "../../Components/Password";
import { useTranslation } from "../../i18n/useTranslation";
import "./Register.css";

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { language } = useAppSelector((state) => state.language);
  const { theme } = useAppSelector((state) => state.theme);
  const t = useTranslation("register");

  const [formData, setFormData] = useState<{
    email: string;
    password: string;
    confirmPassword: string;
    full_name: string;
    organization_name: string;
  }>({
    email: "",
    password: "",
    confirmPassword: "",
    full_name: "",
    organization_name: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isAuthenticated) navigate("/home");
  }, [isAuthenticated, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = t.emailRequired;
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = t.invalidEmail;
    }

    // Password validation - sync with backend requirements
    if (!formData.password) {
      newErrors.password = t.passwordRequired;
    } else {
      // Check all requirements
      const meetsLength = formData.password.length >= 8;
      const meetsUppercase = /[A-Z]/.test(formData.password);
      const meetsLowercase = /[a-z]/.test(formData.password);
      const meetsDigit = /\d/.test(formData.password);
      const meetsSpecial = /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(
        formData.password
      );

      if (!meetsLength) {
        newErrors.password = t.passwordTooShort;
      } else if (!meetsUppercase) {
        newErrors.password = t.passwordMissingUppercase;
      } else if (!meetsLowercase) {
        newErrors.password = t.passwordMissingLowercase;
      } else if (!meetsDigit) {
        newErrors.password = t.passwordMissingDigit;
      } else if (!meetsSpecial) {
        newErrors.password = t.passwordMissingSpecial;
      }
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = t.confirmPasswordRequired;
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t.passwordsNoMatch;
    }

    // Full name validation
    if (!formData.full_name.trim()) {
      newErrors.full_name = t.fullNameRequired;
    }

    // Organization name validation
    if (!formData.organization_name.trim()) {
      newErrors.organization_name = t.organizationRequired;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return { strength: 0, label: "" };

    let score = 0;

    // Check each requirement
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) score++;

    // All 5 requirements met = strong
    if (score === 5) return { strength: 3, label: t.strong };
    // 3-4 requirements = fair
    if (score >= 3) return { strength: 2, label: t.fair };
    // 1-2 requirements = weak
    return { strength: 1, label: t.weak };
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      const result = await dispatch(
        registerUser({
          email: formData.email,
          password: formData.password,
          full_name: formData.full_name,
          organization_name: formData.organization_name,
        })
      );

      if (result.type === "auth/register/fulfilled") {
        toast.success(t.registrationSuccess, {
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: false,
        });
        // Navigate after a short delay to allow toast to show
        setTimeout(() => navigate("/home"), 100);
      } else {
        const errorMessage = result.payload || t.registrationFailed;
        toast.error(errorMessage, {
          autoClose: 3000,
          pauseOnHover: false,
        });
      }
    } catch (error) {
      toast.error(t.unexpectedError, {
        autoClose: 3000,
        pauseOnHover: false,
      });
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = getPasswordStrength(formData.password);

  return (
    <div
      className="container-fluid min-vh-100 d-flex flex-column"
      style={{
        backgroundColor: "#EFECE5",
        fontFamily: "'Montserrat', sans-serif",
      }}
    >
      <div className="d-flex justify-content-center align-items-center flex-grow-1">
        <div
          className="card register-card p-5"
          style={{
            maxWidth: "500px",
            width: "100%",
            borderRadius: "15px",
            position: "relative",
          }}
        >
          {/* Language Selector */}
          <div className="position-absolute top-0 end-0 m-3">
            <div className="dropdown" style={{ position: "relative" }}>
              <button
                className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                type="button"
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                style={{ borderRadius: "20px", fontSize: "0.85rem" }}
              >
                <HiOutlineGlobeAlt size={14} />
                <span>{language === "en" ? "EN" : "FR"}</span>
                <span style={{ fontSize: "0.7rem", marginLeft: "2px" }}>▼</span>
              </button>
              {showLangDropdown && (
                <ul
                  className="dropdown-menu dropdown-menu-end show"
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "100%",
                    marginTop: "0.25rem",
                  }}
                >
                  <li>
                    <button
                      className={`dropdown-item ${
                        language === "en" ? "active" : ""
                      }`}
                      onClick={() => {
                        dispatch(setLanguage("en"));
                        setShowLangDropdown(false);
                      }}
                    >
                      English
                    </button>
                  </li>
                  <li>
                    <button
                      className={`dropdown-item ${
                        language === "fr" ? "active" : ""
                      }`}
                      onClick={() => {
                        dispatch(setLanguage("fr"));
                        setShowLangDropdown(false);
                      }}
                    >
                      Français
                    </button>
                  </li>
                </ul>
              )}
            </div>
          </div>

          <div className="text-center">
            <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
              <img
                src={
                  theme === "dark"
                    ? "/logos/LounaAI-Logos-Final-TransparentBackground/Dark-Logo.png"
                    : "/logos/LounaAI-Logos-Final-TransparentBackground/Light-Logo.png"
                }
                alt="Louna AI Logo"
                style={{
                  height: "48px",
                  width: "auto",
                  objectFit: "contain",
                  maxWidth: "200px",
                }}
              />
            </div>
            <p
              className="register-tagline mb-3"
              style={{
                fontSize: "0.875rem",
                fontWeight: "400",
                letterSpacing: "0.3px",
                lineHeight: "1.5",
              }}
            >
              {t.tagline}
            </p>
            <h4 className="fw-bold mt-3 register-heading">{t.createAccount}</h4>
            <p className="register-text">{t.joinOrganization}</p>
          </div>

          {/* Form */}
          <form className="mt-4" onSubmit={handleRegister}>
            <div className="mb-3">
              <label className="form-label fw-bold register-label">
                {t.emailAddress}
              </label>
              <div className="custom-input-container">
                <span className="custom-input-icon">
                  <HiOutlineEnvelope />
                </span>

                <input
                  type="email"
                  name="email"
                  className="custom-input"
                  placeholder={t.enterEmail}
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>

              {errors.email && (
                <div className="invalid-feedback d-block">{errors.email}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold register-label">
                {t.fullName}
              </label>
              <div className="custom-input-container">
                <span className="custom-input-icon">
                  <HiOutlineUser />
                </span>

                <input
                  type="text"
                  name="full_name"
                  className="custom-input"
                  placeholder={t.enterFullName}
                  value={formData.full_name}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>
              {errors.full_name && (
                <div className="invalid-feedback d-block">
                  {errors.full_name}
                </div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold register-label">
                {t.organizationName}
              </label>
              <div className="custom-input-container">
                <span className="custom-input-icon">
                  <HiOutlineBuildingOffice />
                </span>

                <input
                  type="text"
                  name="organization_name"
                  className="custom-input"
                  placeholder={t.enterOrganization}
                  value={formData.organization_name}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>
              {errors.organization_name && (
                <div className="invalid-feedback d-block">
                  {errors.organization_name}
                </div>
              )}
            </div>

            <div className="mb-3" style={{ position: "relative" }}>
              <label className="form-label fw-bold register-label">
                {t.password}
              </label>
              <PasswordInput
                ref={passwordInputRef}
                value={formData.password}
                onChange={handleInputChange}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={() => setIsPasswordFocused(false)}
                name="password"
                placeholder={t.createPassword}
                autoComplete="new-password"
                required
                disabled={loading}
                error={errors.password}
                icon={<HiOutlineLockClosed className="register-icon" />}
              />
              {errors.password && (
                <div className="invalid-feedback d-block">
                  {errors.password}
                </div>
              )}

              {/* Password Requirements Tooltip - Only show when focused */}
              {isPasswordFocused && formData.password && (
                <PasswordRequirements
                  password={formData.password}
                  language={language}
                  show={isPasswordFocused}
                  inputRef={passwordInputRef}
                />
              )}

              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="mt-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <small
                      className="fw-medium"
                      style={{
                        fontSize: "var(--font-size-xs)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {t.passwordStrength}
                    </small>
                    <small
                      className={`fw-semibold ${
                        passwordStrength.strength === 1
                          ? "text-danger"
                          : passwordStrength.strength === 2
                          ? "text-warning"
                          : "text-success"
                      }`}
                      style={{ fontSize: "var(--font-size-xs)" }}
                    >
                      {passwordStrength.label}
                    </small>
                  </div>
                  <div
                    className="progress"
                    style={{
                      height: "6px",
                      borderRadius: "var(--radius-full)",
                      backgroundColor: "var(--bg-tertiary)",
                    }}
                  >
                    <div
                      className={`progress-bar ${
                        passwordStrength.strength === 1
                          ? "bg-danger"
                          : passwordStrength.strength === 2
                          ? "bg-warning"
                          : "bg-success"
                      }`}
                      style={{
                        width: `${(passwordStrength.strength / 3) * 100}%`,
                        borderRadius: "var(--radius-full)",
                        transition: "width var(--transition-normal)",
                      }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            <div className="mb-4">
              <label className="form-label fw-bold register-label">
                {t.confirmPassword}
              </label>
              <PasswordInput
                value={formData.confirmPassword}
                onChange={handleInputChange}
                name="confirmPassword"
                placeholder={t.confirmYourPassword}
                autoComplete="new-password"
                required
                disabled={loading}
                error={errors.confirmPassword}
                icon={<HiOutlineLockClosed className="register-icon" />}
              />
              {errors.confirmPassword && (
                <div className="invalid-feedback d-block">
                  {errors.confirmPassword}
                </div>
              )}
              {/* Password Match Message */}
              {formData.confirmPassword && !errors.confirmPassword && (
                <div className="mt-2">
                  <small
                    className={`fw-medium ${
                      formData.password === formData.confirmPassword
                        ? "text-success"
                        : "text-danger"
                    }`}
                    style={{ fontSize: "var(--font-size-xs)" }}
                  >
                    {formData.password === formData.confirmPassword
                      ? "✓ " + t.passwordsMatch
                      : "✗ " + t.passwordsNoMatch}
                  </small>
                </div>
              )}
            </div>

            <div className="d-grid mb-4">
              <button
                type="submit"
                className="btn text-white fw-medium"
                style={{
                  backgroundColor: "#000000",
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: "600",
                }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    ></span>
                    {t.creatingAccount}
                  </>
                ) : (
                  t.createAccount
                )}
              </button>
            </div>

            <div className="text-center">
              <p className="mb-0 register-text">
                {t.alreadyHaveAccount}{" "}
                <Link
                  to="/"
                  className="text-decoration-none fw-bold register-link"
                  style={{
                    fontWeight: "600",
                    fontFamily: "'Montserrat', sans-serif",
                  }}
                >
                  {t.signInHere}
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
