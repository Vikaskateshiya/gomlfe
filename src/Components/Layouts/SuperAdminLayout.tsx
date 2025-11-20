import { useState, ReactNode } from "react";
import { Container, Navbar, Nav, Button, Offcanvas } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaTachometerAlt, FaUsers, FaBuilding, FaSignOutAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import { useAppDispatch } from "../../store/hooks";
import { logoutUser } from "../../store/slices/authSlice";

interface SuperAdminLayoutProps {
  children: ReactNode;
}

interface NavItem {
  path: string;
  icon: typeof FaTachometerAlt;
  label: string;
}

function SuperAdminLayout({ children }: SuperAdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [showSidebar, setShowSidebar] = useState<boolean>(false);

  const handleLogout = async (): Promise<void> => {
    try {
      await dispatch(logoutUser());
      toast.success("Logged out successfully");
      // Navigate after logout completes and state is updated
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Logout failed");
    }
  };

  const navItems: NavItem[] = [
    { path: "/super-admin", icon: FaTachometerAlt, label: "Dashboard" },
    { path: "/super-admin/users", icon: FaUsers, label: "All Users" },
    { path: "/super-admin/organizations", icon: FaBuilding, label: "Organizations" },
  ];

  const isActive = (path: string): boolean => {
    if (path === "/super-admin") {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Top Navbar */}
      <Navbar
        expand="lg"
        style={{ backgroundColor: "#0E1A1E", minHeight: "70px" }}
        className="shadow-sm"
      >
        <Container fluid className="px-4">
          <Button
            variant="link"
            className="d-lg-none text-white p-0 me-3"
            onClick={() => setShowSidebar(true)}
            style={{ fontSize: "1.5rem" }}
          >
            <FaBars />
          </Button>

          <Navbar.Brand
            as={Link}
            to="/super-admin"
            className="text-white fw-bold d-flex align-items-center"
            style={{ fontSize: "1.5rem" }}
          >
            <span className="me-2">🛡️</span>
            <span>Platform Admin</span>
          </Navbar.Brand>

          <Nav className="ms-auto d-none d-lg-flex align-items-center">
            {navItems.map((item) => (
              <Nav.Link
                key={item.path}
                as={Link}
                to={item.path}
                className={`text-white px-3 mx-1 d-flex align-items-center ${
                  isActive(item.path) ? "fw-bold" : ""
                }`}
                style={{
                  backgroundColor: isActive(item.path) ? "#1a2f38" : "transparent",
                  borderRadius: "8px",
                  transition: "all 0.3s ease",
                }}
              >
                <item.icon className="me-2" />
                {item.label}
              </Nav.Link>
            ))}

            <Button
              variant="outline-light"
              size="sm"
              onClick={handleLogout}
              className="ms-3"
            >
              <FaSignOutAlt className="me-2" />
              Logout
            </Button>
          </Nav>
        </Container>
      </Navbar>

      {/* Mobile Sidebar */}
      <Offcanvas
        show={showSidebar}
        onHide={() => setShowSidebar(false)}
        placement="start"
        style={{ backgroundColor: "#0E1A1E" }}
      >
        <Offcanvas.Header closeButton closeVariant="white">
          <Offcanvas.Title className="text-white fw-bold">
            <span className="me-2">🛡️</span>
            Platform Admin
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <Nav className="flex-column">
            {navItems.map((item) => (
              <Nav.Link
                key={item.path}
                as={Link}
                to={item.path}
                className={`text-white py-3 px-3 mb-2 d-flex align-items-center ${
                  isActive(item.path) ? "fw-bold" : ""
                }`}
                style={{
                  backgroundColor: isActive(item.path) ? "#1a2f38" : "transparent",
                  borderRadius: "8px",
                }}
                onClick={() => setShowSidebar(false)}
              >
                <item.icon className="me-3" />
                {item.label}
              </Nav.Link>
            ))}

            <hr className="border-secondary my-3" />

            <Button
              variant="outline-light"
              onClick={handleLogout}
              className="w-100"
            >
              <FaSignOutAlt className="me-2" />
              Logout
            </Button>
          </Nav>
        </Offcanvas.Body>
      </Offcanvas>

      {/* Main Content */}
      <div className="flex-grow-1" style={{ backgroundColor: "#f8f9fa" }}>
        {children}
      </div>

      {/* Footer */}
      <footer
        className="py-3 mt-auto"
        style={{ backgroundColor: "#0E1A1E", color: "#fff" }}
      >
        <Container fluid className="px-4">
          <div className="d-flex justify-content-between align-items-center">
            <small>© 2025 Louna Platform Administration</small>
            <small>Version 1.0.0</small>
          </div>
        </Container>
      </footer>
    </div>
  );
}

export default SuperAdminLayout;
