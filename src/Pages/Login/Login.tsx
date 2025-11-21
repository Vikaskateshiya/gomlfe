import React, { useState } from "react";
import {
  HiOutlineUserCircle,
  HiOutlineLockClosed,
  HiOutlineGlobeAlt,
} from "react-icons/hi2";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { loginUser } from "../../store/slices/authSlice";
import { setLanguage } from "../../store/slices/languageSlice";
import { PasswordInput } from "../../Components/Password";
import { useTranslation } from "../../i18n/useTranslation";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const { language } = useAppSelector((state) => state.language);
  const { theme } = useAppSelector((state) => state.theme);
  const t = useTranslation("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);

  // Don't auto-redirect on mount - let the RootRouter and route guards handle that
  // This was causing race conditions on logout

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email || !password) {
      toast.warn(t.pleaseEnter);
      return;
    }

    setLoading(true);
    try {
      const result = await dispatch(loginUser({ email, password }));
      if (result.type === "auth/login/fulfilled") {
        toast.success(t.loginSuccess, {
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: false,
        });

        // Decode JWT token to get user role and redirect accordingly
        const token = localStorage.getItem("auth_token");
        if (token) {
          try {
            const payload = JSON.parse(atob(token.split(".")[1]));
            const redirectPath =
              payload.role === "super_admin" ? "/super-admin" : "/home";
            setTimeout(() => navigate(redirectPath), 100);
          } catch (e) {
            // If token decode fails, default to /home
            setTimeout(() => navigate("/home"), 100);
          }
        } else {
          setTimeout(() => navigate("/home"), 100);
        }
      } else {
        const errorMessage = result.payload || t.invalidCredentials;
        toast.error(errorMessage, {
          autoClose: 3000,
          pauseOnHover: false,
        });
      }
    } catch (error) {
      toast.error(t.loginFailed, {
        autoClose: 3000,
        pauseOnHover: false,
      });
    } finally {
      setLoading(false);
    }
  };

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
          className="card login-card p-5"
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
                  height: "120px",
                  width: "auto",
                  objectFit: "contain",
                  maxWidth: "200px",
                }}
              />
            </div>
            <p
              className="login-tagline mb-3"
              style={{
                fontSize: "0.875rem",
                fontWeight: "400",
                letterSpacing: "0.3px",
                lineHeight: "1.5",
              }}
            >
              {t.tagline}
            </p>
          </div>

          <form className="mt-4" onSubmit={handleLogin}>
            <div className="mb-3">
              <label className="form-label fw-bold login-label">
                {t.email}
              </label>
              <div className="custom-input-container">
                <span className="custom-input-icon">
                  <HiOutlineUserCircle />
                </span>

                <input
                  type="email"
                  className="custom-input"
                  placeholder={t.enterEmail}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold login-label">
                {t.password}
              </label>
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                name="password"
                placeholder={t.enterPassword}
                autoComplete="current-password"
                required
                disabled={loading}
                icon={<HiOutlineLockClosed className="login-icon" />}
              />
            </div>

            {/* Forgot Password Link */}
            <div className="text-end mb-3">
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none login-link"
                style={{ fontSize: "0.9rem" }}
                onClick={() => navigate("/forgot-password")}
              >
                {language === "en"
                  ? "Forgot Password?"
                  : "Mot de passe oublié?"}
              </button>
            </div>

            <div className="d-grid">
              <button
                type="submit"
                className="btn text-white fw-bold"
                style={{
                  backgroundColor: "#000000",
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: "600",
                }}
                disabled={!email || !password || loading}
              >
                {loading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    ></span>
                    {t.loggingIn}
                  </>
                ) : (
                  t.login
                )}
              </button>
            </div>
          </form>

          {/* Registration Link */}
          <div className="text-center mt-4">
            <p className="mb-0 login-text">
              {t.noAccount}{" "}
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none login-link"
                style={{
                  fontWeight: "600",
                  fontFamily: "'Montserrat', sans-serif",
                }}
                onClick={() => navigate("/register")}
              >
                {t.registerHere}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
