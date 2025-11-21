import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "react-bootstrap-icons";
import { FaHome, FaUser, FaSignOutAlt } from "react-icons/fa";
import { Dropdown } from "react-bootstrap";
import logo from "../assets/images/Patient7Logo.jpg";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { logoutUser } from "../store/slices/authSlice";

interface HeaderProps {
  language?: string;
}

const Header: React.FC<HeaderProps> = ({ language = "english" }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const hideBackButton =
    location.pathname === "/" || location.pathname === "/home";

  const handleLogout = async (): Promise<void> => {
    await dispatch(logoutUser());
    navigate("/");
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center"
      style={{
        width: "70%",
        margin: "20px auto 0 auto",
        position: "relative",
      }}
    >
      {/* ✅ Back Button */}
      

      {/* ✅ Home Button */}
      {location.pathname !== "/" && (
        <span
          className="home-btn d-flex align-items-center justify-content-center rounded-circle shadow-sm"
          style={{
            cursor: "pointer",
            fontSize: "1.4rem",
            color: "#0A0A23",
            position: "absolute",
            left: hideBackButton ? "-60px" : "-60px",
            top: "50%",
            transform: "translateY(-50%)",
            width: "42px",
            height: "42px",
            border: "2px solid #0A0A23",
            backgroundColor: "white",
            transition: "all 0.2s ease-in-out",
            zIndex: 2,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#6F42C1";
            e.currentTarget.style.color = "white";
            e.currentTarget.style.transform = "translateY(-50%) scale(1.1)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "white";
            e.currentTarget.style.color = "#0A0A23";
            e.currentTarget.style.transform = "translateY(-50%) scale(1)";
          }}
          onClick={() => {
            // navigate("/home");
            window.location.reload();
          }}
        >
          <FaHome />
        </span>
      )}
      {!hideBackButton && (
        <span
          className="back-btn d-flex align-items-center justify-content-center rounded-circle shadow-sm"
          onClick={() => navigate(-1)}
          style={{
            cursor: "pointer",
            fontSize: "1.4rem",
            color: "#0A0A23",
            position: "absolute",
            left: "-110px",
            top: "50%",
            transform: "translateY(-50%)",
            width: "42px",
            height: "42px",
            border: "2px solid #0A0A23",
            backgroundColor: "white",
            transition: "all 0.2s ease-in-out",
            zIndex: 2,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#6F42C1";
            e.currentTarget.style.color = "white";
            e.currentTarget.style.transform = "translateY(-50%) scale(1.1)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "white";
            e.currentTarget.style.color = "#0A0A23";
            e.currentTarget.style.transform = "translateY(-50%) scale(1)";
          }}
        >
          <ArrowLeft />
        </span>
      )}

      {/* ✅ User Menu (only show if authenticated) */}
      {isAuthenticated && user && (
        <div
          className="user-menu"
          style={{
            position: "absolute",
            right: "-60px",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 2,
          }}
        >
          <Dropdown>
            <Dropdown.Toggle
              variant="outline-primary"
              className="d-flex align-items-center gap-2"
              style={{
                border: "2px solid #0A0A23",
                backgroundColor: "white",
                color: "#0A0A23",
                borderRadius: "25px",
                padding: "8px 16px",
                fontSize: "0.9rem",
                fontWeight: "500",
                transition: "all 0.2s ease-in-out",
              }}
            >
              <FaUser />
              <span>{user.full_name}</span>
            </Dropdown.Toggle>

            <Dropdown.Menu
              style={{
                minWidth: "200px",
                border: "1px solid #e0e0e0",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            >
              <Dropdown.Item
                className="d-flex align-items-center gap-2"
                style={{ padding: "8px 16px" }}
                disabled
              >
                <div>
                  <div style={{ fontWeight: "600", fontSize: "0.9rem" }}>
                    {user.full_name}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "#666" }}>
                    {user.email}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#888" }}>
                    {user.organization_name}
                  </div>
                </div>
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item
                onClick={handleLogout}
                className="d-flex align-items-center gap-2 text-danger"
                style={{ padding: "8px 16px" }}
              >
                <FaSignOutAlt />
                Logout
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      )}

      {/* ✅ Header Box */}
      <div
        className="d-flex align-items-center bg-white shadow-sm px-3 py-3 mb-3 w-100"
        style={{
          borderTop: "4px solid #0A0A23",
          borderRadius: "12px",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <h4
          className="mb-0 fw-bold d-flex align-items-center justify-content-center gap-3 flex-wrap"
          style={{
            fontSize: "clamp(1rem, 2vw, 1.4rem)",
            lineHeight: "1.3",
            maxWidth: "90%",
          }}
        >
          <img
            src={logo}
            alt="Patient7 Logo"
            style={{
              height: "35px",
              objectFit: "contain",
              cursor: "pointer",
            }}
            className="logo"
            onClick={() => navigate("/home")}
          />

          <span
            className="fw-bold"
            style={{
              fontSize: "clamp(0.9rem, 1.8vw, 1.2rem)",
              whiteSpace: "normal",
              wordBreak: "break-word",
              textAlign: "center",
              lineHeight: "1.3",
            }}
          >
            {language === "en"
              ? "MEDICAL TRANSCRIPTION & CLINICAL NOTE GENERATION"
              : "TRANSCRIPTION MÉDICALE ET GÉNÉRATION DE NOTES CLINIQUES"}
          </span>
        </h4>
      </div>

      {/* ✅ Mobile Responsiveness */}
      <style>
        {`
          @media (max-width: 768px) {
            .back-btn {
              display: none !important; /* ✅ Hide back button on mobile */
            }
            .user-menu {
              right: -40px !important;
            }
            .user-menu .dropdown-toggle span {
              display: none !important;
            }
            h4 {
              flex-direction: column !important;
              gap: 0.5rem !important;
            }
            img {
              height: 30px !important;
            }
            span.fw-bold {
              font-size: 1rem !important;
              line-height: 1.2 !important;
            }
          }

          @media (max-width: 500px) {
            div[style*="position: relative"] {
              margin: 10px auto;
            }
            span.home-btn {
              left: -50px !important;
            }
            .user-menu {
              right: -30px !important;
            }
            span.fw-bold {
              font-size: 0.7rem !important;
              line-height: 1 !important;
            }
            .logo{
            display:none;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Header;
