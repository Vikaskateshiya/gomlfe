import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  HiOutlineBars3,
  HiOutlineQuestionMarkCircle,
  HiOutlineCog6Tooth,
  HiOutlineUser,
  HiOutlineArrowRightOnRectangle,
  HiOutlineMagnifyingGlass,
  HiOutlineHome,
  HiOutlineDocumentText,
  HiOutlineUserGroup,
  HiOutlinePlus,
} from "react-icons/hi2";
import { Dropdown, Modal } from "react-bootstrap";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logoutUser } from "../../store/slices/authSlice";
import { setLanguage } from "../../store/slices/languageSlice";
import { useTranslation } from "../../i18n/useTranslation";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import "./TopHeader.css";

interface TopHeaderProps {
  onToggleNav: () => void;
  isNavExpanded: boolean;
}

const TopHeader: React.FC<TopHeaderProps> = ({
  onToggleNav,
  isNavExpanded,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { language } = useAppSelector((state) => state.language);
  const { theme } = useAppSelector((state) => state.theme);
  const t = useTranslation("topHeader");
  const leftNavT = useTranslation("leftNav");
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    // Don't navigate manually - let the route guards handle the redirect
    // when isAuthenticated becomes false
  };

  const handleLanguageChange = (lang: string) => {
    if (lang === "en" || lang === "fr") {
      dispatch(setLanguage(lang));
    }
  };

  // Handle hamburger click - on mobile open drawer, on desktop toggle nav
  const handleHamburgerClick = () => {
    if (window.innerWidth < 768) {
      setIsMobileDrawerOpen(true);
    } else {
      onToggleNav();
    }
  };

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Handle search on Enter key
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery(""); // Clear search input after navigation
    }
  };

  // Keyboard shortcut: Cmd/Ctrl+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Cmd+K (Mac) or Ctrl+K (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (searchInputRef.current) {
          searchInputRef.current.focus();
          searchInputRef.current.select();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <header className="top-header">
        <div className="top-header-content">
          {/* Hamburger Menu Icon */}
          <button
            className="hamburger-btn"
            onClick={handleHamburgerClick}
            aria-label="Toggle navigation"
            aria-expanded={isNavExpanded}
          >
            <HiOutlineBars3 size={20} />
          </button>

          {/* Logo/Brand */}
          <div
            className="logo-section"
            onClick={() => navigate("/home")}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              height: "100%",
              cursor: "pointer",
            }}
          >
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
                objectPosition: "center",
                transition: "opacity 0.2s ease",
                display: "block",
                margin: "0 auto",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "0.8";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "1";
              }}
            />
            {/* <span className="logo-tagline">{t.tagline}</span> */}
          </div>

          {/* Search Bar */}
          <div className="search-section">
            <HiOutlineMagnifyingGlass className="search-icon" size={16} />
            <input
              ref={searchInputRef}
              type="text"
              className="search-input"
              placeholder={t.search}
              aria-label="Search"
              value={searchQuery}
              onChange={handleSearchChange}
              onKeyDown={handleSearchKeyDown}
            />
          </div>

          {/* Right Side Actions */}
          <div className="header-actions">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Help Icon */}
            <button
              className="header-icon-btn"
              onClick={() => navigate("/help")}
              aria-label={t.help}
              title={t.help}
            >
              <HiOutlineQuestionMarkCircle size={20} />
            </button>

            {/* Settings Icon */}
            <button
              className="header-icon-btn"
              onClick={() => navigate("/settings")}
              aria-label={t.settings}
              title={t.settings}
            >
              <HiOutlineCog6Tooth size={20} />
            </button>

            {/* Profile Dropdown */}
            <Dropdown align="end" drop="down">
              <Dropdown.Toggle
                as="button"
                className="profile-dropdown-toggle"
                aria-label="User menu"
                id="profile-dropdown-toggle"
              >
                <div className="profile-avatar">
                  <HiOutlineUser size={16} />
                </div>
                <span className="profile-name">
                  {user?.full_name?.split(" ")[0] || "User"}
                </span>
              </Dropdown.Toggle>

              <Dropdown.Menu
                className="profile-dropdown-menu"
                style={{ zIndex: 1050 }}
                popperConfig={{
                  modifiers: [
                    {
                      name: "offset",
                      options: {
                        offset: [0, 8],
                      },
                    },
                    {
                      name: "preventOverflow",
                      options: {
                        boundary: "viewport",
                        padding: 8,
                      },
                    },
                    {
                      name: "flip",
                      options: {
                        fallbackPlacements: [
                          "bottom-start",
                          "top-end",
                          "top-start",
                        ],
                      },
                    },
                  ],
                }}
              >
                <Dropdown.ItemText className="profile-dropdown-header">
                  <div className="profile-info">
                    <div className="profile-info-name">
                      {user?.full_name || "User"}
                    </div>
                    <div className="profile-info-email">
                      {user?.email || ""}
                    </div>
                  </div>
                </Dropdown.ItemText>
                <Dropdown.Divider />
                <Dropdown.Item onClick={() => navigate("/settings/account")}>
                  <HiOutlineCog6Tooth className="me-2" />
                  {t.accountSettings}
                </Dropdown.Item>
                <Dropdown.ItemText>
                  <div className="language-switcher-header">{t.language}</div>
                  <div className="language-switcher-buttons">
                    <button
                      className={`lang-btn ${
                        language === "en" ? "active" : ""
                      }`}
                      onClick={() => handleLanguageChange("en")}
                    >
                      {t.english}
                    </button>
                    <button
                      className={`lang-btn ${
                        language === "fr" ? "active" : ""
                      }`}
                      onClick={() => handleLanguageChange("fr")}
                    >
                      {t.french}
                    </button>
                  </div>
                </Dropdown.ItemText>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout} className="logout-item">
                  <HiOutlineArrowRightOnRectangle className="me-2" />
                  {t.logout}
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </div>
      </header>

      {/* Mobile Quick Access Drawer */}
      <Modal
        show={isMobileDrawerOpen}
        onHide={() => setIsMobileDrawerOpen(false)}
        className="d-md-none mobile-drawer-modal"
        centered={false}
        style={{ margin: 0 }}
        contentClassName="mobile-drawer-content"
      >
        <Modal.Header
          closeButton
          style={{
            backgroundColor: "#FFFFFF",
            borderBottom: "2px solid #212529",
            padding: "1rem 1.5rem",
          }}
        >
          <Modal.Title
            style={{ color: "#212529", fontSize: "1.25rem", fontWeight: "600" }}
          >
            {t.menu}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: "#FFFFFF", padding: 0 }}>
          {/* Navigation Items */}
          <div style={{ padding: "1rem 1.5rem" }}>
            {/* New Session Button */}
            <button
              className="btn w-100 d-flex align-items-center justify-content-start gap-3 mb-3"
              style={{
                padding: "14px 16px",
                fontSize: "1rem",
                fontWeight: "600",
                backgroundColor:
                  location.pathname === "/new-session" ? "#212529" : "#F5F5F5",
                border:
                  location.pathname === "/new-session"
                    ? "none"
                    : "1px solid #E0E0E0",
                color:
                  location.pathname === "/new-session" ? "#FFFFFF" : "#212529",
                borderRadius: "8px",
              }}
              onClick={() => {
                navigate("/new-session");
                setIsMobileDrawerOpen(false);
              }}
            >
              <HiOutlinePlus size={20} />
              {leftNavT.newSession}
            </button>

            {/* Navigation Items */}
            <div className="d-flex flex-column gap-2 mb-4">
              <button
                className="btn w-100 d-flex align-items-center justify-content-start gap-3"
                style={{
                  padding: "14px 16px",
                  fontSize: "1rem",
                  fontWeight: location.pathname === "/home" ? "600" : "500",
                  backgroundColor:
                    location.pathname === "/home" ? "#E8F0FE" : "transparent",
                  border: "none",
                  color: location.pathname === "/home" ? "#4285F4" : "#212529",
                  borderRadius: "8px",
                }}
                onClick={() => {
                  navigate("/home");
                  setIsMobileDrawerOpen(false);
                }}
              >
                <HiOutlineHome size={20} />
                {leftNavT.dashboard}
              </button>

              <button
                className="btn w-100 d-flex align-items-center justify-content-start gap-3"
                style={{
                  padding: "14px 16px",
                  fontSize: "1rem",
                  fontWeight: location.pathname === "/sessions" ? "600" : "500",
                  backgroundColor:
                    location.pathname === "/sessions"
                      ? "#E8F0FE"
                      : "transparent",
                  border: "none",
                  color:
                    location.pathname === "/sessions" ? "#4285F4" : "#212529",
                  borderRadius: "8px",
                }}
                onClick={() => {
                  navigate("/sessions");
                  setIsMobileDrawerOpen(false);
                }}
              >
                <HiOutlineDocumentText size={20} />
                {leftNavT.sessions}
              </button>

              <button
                className="btn w-100 d-flex align-items-center justify-content-start gap-3"
                style={{
                  padding: "14px 16px",
                  fontSize: "1rem",
                  fontWeight: location.pathname === "/patients" ? "600" : "500",
                  backgroundColor:
                    location.pathname === "/patients"
                      ? "#E8F0FE"
                      : "transparent",
                  border: "none",
                  color:
                    location.pathname === "/patients" ? "#4285F4" : "#212529",
                  borderRadius: "8px",
                }}
                onClick={() => {
                  navigate("/patients");
                  setIsMobileDrawerOpen(false);
                }}
              >
                <HiOutlineUserGroup size={20} />
                {leftNavT.patients}
              </button>
            </div>
          </div>

          {/* Dark Separator */}
          <div
            style={{
              height: "3px",
              backgroundColor: "#212529",
              margin: "0 1.5rem",
              borderRadius: "2px",
            }}
          />

          {/* Profile Section */}
          <div style={{ padding: "1.5rem" }}>
            <button
              className="btn w-100 d-flex align-items-center gap-3 mb-4"
              style={{
                padding: 0,
                border: "none",
                backgroundColor: "transparent",
                textAlign: "left",
              }}
              onClick={() => {
                navigate("/settings/account");
                setIsMobileDrawerOpen(false);
              }}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  backgroundColor: "#E8F0FE",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <HiOutlineUser size={24} color="#4285F4" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    color: "#212529",
                    fontWeight: "600",
                    fontSize: "1rem",
                    marginBottom: "4px",
                  }}
                >
                  {user?.full_name || "User"}
                </div>
                <div
                  style={{
                    color: "#6C757D",
                    fontSize: "0.875rem",
                  }}
                >
                  {user?.email || ""}
                </div>
              </div>
            </button>
          </div>

          {/* Dark Separator */}
          <div
            style={{
              height: "3px",
              backgroundColor: "#212529",
              margin: "0 1.5rem",
              borderRadius: "2px",
            }}
          />

          {/* Language Switcher */}
          <div style={{ padding: "1.5rem" }}>
            <div
              style={{
                color: "#212529",
                fontSize: "0.9rem",
                marginBottom: "12px",
                fontWeight: "600",
              }}
            >
              {language === "en" ? "Language / Langue" : "Langue / Language"}
            </div>
            <div className="d-flex gap-2">
              <button
                className={`btn flex-fill ${
                  language === "en" ? "btn-primary" : "btn-outline-secondary"
                }`}
                style={{
                  padding: "10px",
                  fontSize: "0.9rem",
                  backgroundColor:
                    language === "en" ? "#4285F4" : "transparent",
                  borderColor: language === "en" ? "#4285F4" : "#E0E0E0",
                  color: language === "en" ? "white" : "#212529",
                  fontWeight: "600",
                }}
                onClick={() => handleLanguageChange("en")}
              >
                English
              </button>
              <button
                className={`btn flex-fill ${
                  language === "fr" ? "btn-primary" : "btn-outline-secondary"
                }`}
                style={{
                  padding: "10px",
                  fontSize: "0.9rem",
                  backgroundColor:
                    language === "fr" ? "#4285F4" : "transparent",
                  borderColor: language === "fr" ? "#4285F4" : "#E0E0E0",
                  color: language === "fr" ? "white" : "#212529",
                  fontWeight: "600",
                }}
                onClick={() => handleLanguageChange("fr")}
              >
                Français
              </button>
            </div>
          </div>

          {/* Dark Separator */}
          <div
            style={{
              height: "3px",
              backgroundColor: "#212529",
              margin: "0 1.5rem",
              borderRadius: "2px",
            }}
          />

          {/* Logout Button */}
          <div style={{ padding: "1.5rem" }}>
            <button
              className="btn btn-danger w-100 d-flex align-items-center justify-content-center gap-2"
              style={{
                padding: "12px",
                fontSize: "1rem",
                fontWeight: "600",
              }}
              onClick={() => {
                handleLogout();
                setIsMobileDrawerOpen(false);
              }}
            >
              <HiOutlineArrowRightOnRectangle size={18} />
              {t.logout}
            </button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default TopHeader;
