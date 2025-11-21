import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaTachometerAlt,
  FaPlus,
  FaUser,
  FaSignOutAlt,
  FaUsers,
  FaFileAlt,
  FaEllipsisH,
  FaQuestionCircle,
  FaCog,
} from "react-icons/fa";
import {
  HiOutlineHome,
  HiOutlineDocumentText,
  HiOutlineUserGroup,
  HiOutlinePlus,
} from "react-icons/hi2";
import { IconType } from "react-icons";
import { Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { logoutUser } from "../store/slices/authSlice";
import { setLanguage } from "../store/slices/languageSlice";
import { useTranslation } from "../i18n/useTranslation";
import "./LeftNav.css";

interface LeftNavProps {
  isExpanded?: boolean;
  onToggle?: () => void;
}

interface NavItem {
  id: string;
  icon: IconType;
  label: string;
  path: string;
  active: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

const LeftNav = ({ isExpanded = true, onToggle }: LeftNavProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { language } = useAppSelector((state) => state.language);
  const { theme } = useAppSelector((state) => state.theme);
  const t = useTranslation("leftNav") as {
    dashboard: string;
    sessions: string;
    patients: string;
    newSession: string;
    help: string;
    settings: string;
    logout: string;
  };
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Load nav state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem("louna_nav_expanded");
    if (savedState !== null && onToggle) {
      const savedExpanded = savedState === "true";
      // Note: Parent component should handle initial state
    }
  }, [onToggle]);

  // Save nav state to localStorage when it changes
  useEffect(() => {
    localStorage.setItem("louna_nav_expanded", isExpanded.toString());
  }, [isExpanded]);

  const handleLanguageChange = (lang: "en" | "fr"): void => {
    dispatch(setLanguage(lang));
  };

  const handleLogout = async (): Promise<void> => {
    await dispatch(logoutUser());
    navigate("/");
  };

  const navItems: NavItem[] = [
    {
      id: "dashboard",
      icon: HiOutlineHome,
      label: t.dashboard,
      path: "/home",
      active: location.pathname === "/home",
    },
    {
      id: "sessions",
      icon: HiOutlineDocumentText,
      label: t.sessions,
      path: "/sessions",
      active: location.pathname === "/sessions",
    },
    {
      id: "patients",
      icon: HiOutlineUserGroup,
      label: t.patients,
      path: "/patients",
      active: location.pathname === "/patients",
    },
  ];

  return (
    <>
      {/* Desktop Navigation */}
      <nav
        className={`left-nav d-none d-md-flex flex-column h-100 ${
          isExpanded ? "expanded" : "collapsed"
        }`}
        role="navigation"
        aria-label="Main navigation"
        style={{
          width: isExpanded ? "240px" : "80px",
          backgroundColor: "var(--louna-bg-primary)",
          minHeight: "calc(100vh - 64px)",
          position: "fixed",
          left: 0,
          top: "64px",
          zIndex: 200,
          boxShadow: "1px 0 4px rgba(0,0,0,0.05)",
          transition: "width 0.3s ease, background-color 0.3s ease",
          borderTop: "none",
          border: "none",
          borderRight: `1px solid var(--louna-border-light)`,
        }}
      >
        {/* New Session Button */}
        <div
          className="px-2 py-3 border-bottom"
          style={{ borderColor: "var(--louna-border-light)" }}
        >
          <OverlayTrigger
            placement="right"
            delay={{ show: 300, hide: 0 }}
            overlay={
              !isExpanded ? (
                <Tooltip id="new-session-tooltip">{t.newSession}</Tooltip>
              ) : (
                <span></span>
              )
            }
          >
            <div
              className={`new-session-btn ${
                location.pathname === "/new-session" ? "active" : ""
              }`}
              onClick={() => navigate("/new-session")}
              role="button"
              tabIndex={0}
              aria-label={t.newSession}
              aria-current={
                location.pathname === "/new-session" ? "page" : undefined
              }
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate("/new-session");
                }
              }}
              style={{
                backgroundColor:
                  location.pathname === "/new-session"
                    ? "var(--louna-accent-teal)"
                    : "transparent", // #6dead2 when active
                color: "var(--louna-text-primary)", // #07173b
                borderRadius: "8px",
                padding: "12px 8px",
                cursor: "pointer",
                display: "flex",
                flexDirection: isExpanded ? "row" : "column",
                alignItems: "center",
                justifyContent: isExpanded ? "center" : "center",
                gap: isExpanded ? "8px" : "6px",
                transition: "all 0.2s ease",
                border: `1px solid var(--louna-border-light)`,
                position: "relative",
              }}
              onMouseEnter={(e: React.MouseEvent<HTMLDivElement>) => {
                e.currentTarget.style.backgroundColor = "var(--louna-bg-hover)";
              }}
              onMouseLeave={(e: React.MouseEvent<HTMLDivElement>) => {
                e.currentTarget.style.backgroundColor =
                  location.pathname === "/new-session"
                    ? "var(--louna-accent-teal)"
                    : "transparent";
              }}
              onFocus={(e: React.FocusEvent<HTMLDivElement>) => {
                e.currentTarget.style.backgroundColor = "var(--louna-bg-hover)";
                e.currentTarget.style.outline = `2px solid var(--louna-primary)`;
                e.currentTarget.style.outlineOffset = "2px";
              }}
              onBlur={(e: React.FocusEvent<HTMLDivElement>) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.outline = "none";
              }}
            >
              <HiOutlinePlus 
                size={20} 
                color={location.pathname === "/new-session" ? "#07173b" : "var(--louna-text-primary)"} 
              />
              {isExpanded && (
                <span
                  style={{
                    fontSize: "0.85rem",
                    fontWeight: "600",
                    textAlign: "center",
                    whiteSpace: "nowrap",
                    color: location.pathname === "/new-session" ? "#07173b" : "var(--louna-text-primary)", // Dark color when active
                  }}
                >
                  {t.newSession}
                </span>
              )}
            </div>
          </OverlayTrigger>
        </div>

        {/* Navigation Items */}
        <div className="flex-grow-1 d-flex flex-column py-3">
          {navItems.map((item) => {
            const navItem = (
              <div
                key={item.id}
                className={`nav-item d-flex align-items-center py-3 px-2 mb-2 ${
                  item.active ? "active" : ""
                } ${item.disabled ? "disabled" : ""}`}
                role="button"
                tabIndex={item.disabled ? -1 : 0}
                aria-label={item.label}
                aria-current={item.active ? "page" : undefined}
                aria-disabled={item.disabled}
                style={{
                  cursor: item.disabled ? "not-allowed" : "pointer",
                  opacity: item.disabled ? 0.5 : 1,
                  backgroundColor: item.active
                    ? "var(--louna-accent-teal) !important"
                    : "transparent", // #6dead2 for active
                  borderRadius: "8px",
                  margin: "0 8px",
                  transition: "all 0.2s ease",
                  position: "relative",
                  flexDirection: isExpanded ? "row" : "column",
                  justifyContent: isExpanded ? "flex-start" : "center",
                  gap: isExpanded ? "12px" : "4px",
                }}
                onClick={
                  item.disabled
                    ? undefined
                    : item.onClick ||
                      (() => {
                        navigate(item.path);
                        setIsMobileMenuOpen(false);
                      })
                }
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (!item.disabled && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    navigate(item.path);
                    setIsMobileMenuOpen(false);
                  }
                }}
                onMouseEnter={(e: React.MouseEvent<HTMLDivElement>) => {
                  if (!item.disabled && !item.active) {
                    e.currentTarget.style.backgroundColor = "#F5F5F5";
                  }
                }}
                onMouseLeave={(e: React.MouseEvent<HTMLDivElement>) => {
                  if (!item.active) {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }
                }}
                onFocus={(e: React.FocusEvent<HTMLDivElement>) => {
                  if (!item.disabled && !item.active) {
                    e.currentTarget.style.backgroundColor =
                      "var(--louna-bg-hover)";
                    e.currentTarget.style.outline = `2px solid var(--louna-primary)`;
                    e.currentTarget.style.outlineOffset = "2px";
                  }
                }}
                onBlur={(e: React.FocusEvent<HTMLDivElement>) => {
                  if (!item.active) {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }
                  e.currentTarget.style.outline = "none";
                }}
              >
                {/* Active indicator - left border */}
                {item.active && (
                  <div
                    className="nav-active-indicator"
                    style={{
                      position: "absolute",
                      left: 0,
                      top: "50%",
                      transform: "translateY(-50%)",
                      width: "3px",
                      height: "60%",
                      backgroundColor: "var(--louna-text-primary)", // #07173b
                      borderRadius: "0 2px 2px 0",
                    }}
                  />
                )}
                <item.icon
                  size={20}
                  color={
                    item.active
                      ? "#07173b" // Dark color when active (both themes)
                      : "var(--louna-text-primary)"
                  }
                  style={{
                    flexShrink: 0,
                    transition: "color 0.2s ease",
                  }}
                />
                {isExpanded && (
                  <span
                    style={{
                      color: item.active ? "#07173b" : "var(--louna-text-primary)", // Dark color when active (both themes)
                      fontSize: "0.85rem",
                      textAlign: "left",
                      fontWeight: item.active ? "600" : "500",
                      whiteSpace: "nowrap",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {item.label}
                  </span>
                )}
              </div>
            );

            // Wrap with tooltip if collapsed
            if (!isExpanded && !item.disabled) {
              return (
                <OverlayTrigger
                  key={item.id}
                  placement="right"
                  delay={{ show: 300, hide: 0 }}
                  overlay={
                    <Tooltip id={`${item.id}-tooltip`}>{item.label}</Tooltip>
                  }
                >
                  {navItem}
                </OverlayTrigger>
              );
            }

            return navItem;
          })}
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      <div
        className="d-md-none position-fixed bottom-0 start-0 end-0"
        style={{
          backgroundColor: "var(--louna-bg-primary)",
          zIndex: 1000,
          boxShadow: "0 -2px 8px rgba(0,0,0,0.1)",
          borderTop: `1px solid var(--louna-border-light)`,
        }}
      >
        <div className="d-flex justify-content-around align-items-center py-2">
          {navItems
            .filter((item) => !item.disabled)
            .map((item) => (
              <div
                key={item.id}
                className={`mobile-nav-item d-flex flex-column align-items-center py-2 px-2 ${
                  item.active ? "active" : ""
                }`}
                style={{
                  cursor: "pointer",
                  borderRadius: "8px",
                  backgroundColor: item.active
                    ? "var(--louna-accent-teal)"
                    : "transparent",
                  transition: "all 0.2s ease",
                  minWidth: "60px",
                  textAlign: "center",
                }}
                onClick={item.onClick || (() => navigate(item.path))}
              >
                <item.icon 
                  size={20} 
                  color={item.active ? "#07173b" : "var(--louna-text-primary)"} 
                />
                <span
                  style={{
                    color: item.active ? "#07173b" : "var(--louna-text-primary)", // Dark color when active
                    fontSize: "0.6rem",
                    marginTop: "2px",
                    fontWeight: item.active ? "600" : "500",
                    lineHeight: "1.1",
                  }}
                >
                  {item.label}
                </span>
              </div>
            ))}
          {/* New Session Button */}
          <div
            className="mobile-nav-item d-flex flex-column align-items-center py-2 px-2"
            style={{
              cursor: "pointer",
              borderRadius: "8px",
              backgroundColor:
                location.pathname === "/new-session"
                  ? "var(--louna-accent-teal)"
                  : "transparent",
              transition: "all 0.2s ease",
              minWidth: "60px",
              textAlign: "center",
              border:
                location.pathname === "/new-session"
                  ? "none"
                  : `1px solid var(--louna-border-light)`,
            }}
            onClick={() => navigate("/new-session")}
          >
            <HiOutlinePlus 
              size={20} 
              color={location.pathname === "/new-session" ? "#07173b" : "var(--louna-text-primary)"} 
            />
            <span
              style={{
                color: location.pathname === "/new-session" ? "#07173b" : "var(--louna-text-primary)", // Dark color when active
                fontSize: "0.6rem",
                marginTop: "2px",
                fontWeight: location.pathname === "/new-session" ? "600" : "500",
                lineHeight: "1.1",
              }}
            >
              New
            </span>
          </div>
          {/* More Menu Button */}
          <div
            className="mobile-nav-item d-flex flex-column align-items-center py-2 px-2"
            style={{
              cursor: "pointer",
              borderRadius: "8px",
              backgroundColor: "transparent",
              transition: "all 0.2s ease",
              minWidth: "60px",
              textAlign: "center",
            }}
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <FaEllipsisH size={20} color="var(--louna-text-secondary)" />
            <span
              style={{
                color: "var(--louna-text-primary)",
                fontSize: "0.6rem",
                marginTop: "2px",
                fontWeight: "500",
                lineHeight: "1.1",
              }}
            >
              More
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Menu Modal */}
      <Modal
        show={isMobileMenuOpen}
        onHide={() => setIsMobileMenuOpen(false)}
        centered
        className="d-md-none mobile-menu-modal"
      >
        <Modal.Header
          closeButton
          style={{
            backgroundColor: "var(--louna-bg-primary)",
            borderBottom: `1px solid var(--louna-border-light)`,
          }}
        >
          <Modal.Title
            style={{ color: "var(--louna-text-primary)", fontSize: "1.1rem" }}
          >
            {language === "en" ? "Menu" : "Menu"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body
          style={{
            backgroundColor: "var(--louna-bg-primary)",
            padding: "1.5rem",
          }}
        >
          {/* User Profile */}
          <div
            className="d-flex align-items-center mb-4 pb-3"
            style={{ borderBottom: `1px solid var(--louna-border-light)` }}
          >
            <div
              style={{
                width: "50px",
                height: "50px",
                backgroundColor: "#E8F0FE",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginRight: "15px",
              }}
            >
              <FaUser size={24} color="#4285F4" />
            </div>
            <div>
              <div
                style={{
                  color: "var(--louna-text-primary)",
                  fontWeight: "600",
                  fontSize: "1rem",
                }}
              >
                {user?.full_name || "User"}
              </div>
              <div
                style={{
                  color: "var(--louna-text-secondary)",
                  fontSize: "0.85rem",
                }}
              >
                {user?.email || ""}
              </div>
            </div>
          </div>

          {/* Help Button */}
          <button
            className="btn w-100 d-flex align-items-center justify-content-start gap-2 mb-2"
            style={{
              padding: "12px",
              fontSize: "1rem",
              fontWeight: "500",
              backgroundColor: "var(--louna-bg-hover)",
              border: `1px solid var(--louna-border-light)`,
              color: "var(--louna-text-primary)",
              borderRadius: "8px",
            }}
            onClick={() => {
              navigate("/help");
              setIsMobileMenuOpen(false);
            }}
          >
            <FaQuestionCircle size={18} />
            {t.help}
          </button>

          {/* Settings Button */}
          <button
            className="btn w-100 d-flex align-items-center justify-content-start gap-2 mb-4"
            style={{
              padding: "12px",
              fontSize: "1rem",
              fontWeight: "500",
              backgroundColor: "var(--louna-bg-hover)",
              border: `1px solid var(--louna-border-light)`,
              color: "var(--louna-text-primary)",
              borderRadius: "8px",
            }}
            onClick={() => {
              navigate("/settings");
              setIsMobileMenuOpen(false);
            }}
          >
            <FaCog size={18} />
            {t.settings}
          </button>

          {/* Language Switcher */}
          <div className="mb-4">
            <div
              style={{
                color: "#212529",
                fontSize: "0.9rem",
                marginBottom: "12px",
                fontWeight: "500",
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

          {/* Logout Button */}
          <button
            className="btn btn-danger w-100 d-flex align-items-center justify-content-center gap-2"
            style={{
              padding: "12px",
              fontSize: "1rem",
              fontWeight: "600",
              marginTop: "20px",
            }}
            onClick={() => {
              handleLogout();
              setIsMobileMenuOpen(false);
            }}
          >
            <FaSignOutAlt size={18} />
            {t.logout}
          </button>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default LeftNav;
