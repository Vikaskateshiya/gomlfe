import React, { useState, useEffect } from "react";
import { Card, Container, Row, Col, Spinner, Alert } from "react-bootstrap";
import { FaUsers, FaBuilding, FaChartLine, FaUserPlus } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import SuperAdminLayout from "../../Components/Layouts/SuperAdminLayout";
import SuperAdminApi from "../../Service/SuperAdminApi";
import { toast } from "react-toastify";

function SuperAdminDashboard() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await SuperAdminApi.getPlatformAnalytics();
      setAnalytics(data);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load analytics data";
      console.error("Error loading analytics:", err);
      setError(errorMessage);
      if ((err as any).response?.status === 403) {
        toast.error("Access denied. Super admin role required.");
        navigate("/home");
      }
    } finally {
      setLoading(false);
    }
  };

  interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    color: string;
    subtitle?: string;
  }

  const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color, subtitle }) => (
    <Card className="h-100 border-0 shadow-sm">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <div className="text-muted mb-2" style={{ fontSize: "0.875rem" }}>
              {title}
            </div>
            <h2 className="mb-1" style={{ color: color || "#0E1A1E" }}>
              {value}
            </h2>
            {subtitle && (
              <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                {subtitle}
              </div>
            )}
          </div>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              backgroundColor: color ? `${color}15` : "#F8F6EE",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon size={24} className={color || "#0E1A1E"} />
          </div>
        </div>
      </Card.Body>
    </Card>
  );

  return (
    <SuperAdminLayout>
      <Container fluid className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="mb-1">Super Admin Dashboard</h1>
            <p className="text-muted mb-0">Platform-wide analytics and metrics</p>
          </div>
        </div>

        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" role="status" variant="primary">
              <span className="visually-hidden">Loading...</span>
            </Spinner>
            <p className="mt-3 text-muted">Loading analytics...</p>
          </div>
        )}

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
            <button
              className="btn btn-sm btn-outline-danger ms-2"
              onClick={loadAnalytics}
            >
              Retry
            </button>
          </Alert>
        )}

        {!loading && !error && analytics && (
          <>
            <Row className="g-4 mb-4">
              <Col xs={12} md={6} lg={3}>
                <StatCard
                  title="Total Users"
                  value={analytics.total_users}
                  icon={FaUsers}
                  color="#0E1A1E"
                  subtitle={`${analytics.active_users} active`}
                />
              </Col>
              <Col xs={12} md={6} lg={3}>
                <StatCard
                  title="Total Organizations"
                  value={analytics.total_organizations}
                  icon={FaBuilding}
                  color="#2563eb"
                  subtitle={`${analytics.active_organizations} active`}
                />
              </Col>
              <Col xs={12} md={6} lg={3}>
                <StatCard
                  title="New Users (7 days)"
                  value={analytics.new_users_this_week}
                  icon={FaUserPlus}
                  color="#059669"
                />
              </Col>
              <Col xs={12} md={6} lg={3}>
                <StatCard
                  title="New Users (30 days)"
                  value={analytics.new_users_this_month}
                  icon={FaChartLine}
                  color="#7c3aed"
                />
              </Col>
            </Row>

            <Row className="g-4">
              <Col xs={12} md={6}>
                <Card className="border-0 shadow-sm h-100">
                  <Card.Body>
                    <h5 className="mb-3">Growth This Week</h5>
                    <div className="mb-3 pb-3 border-bottom">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">New Users</span>
                        <span className="fw-bold" style={{ color: "#059669" }}>
                          +{analytics.new_users_this_week}
                        </span>
                      </div>
                    </div>
                    <div className="mb-3 pb-3 border-bottom">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">New Organizations</span>
                        <span className="fw-bold" style={{ color: "#059669" }}>
                          +{analytics.new_orgs_this_week}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Active Users</span>
                        <span className="fw-bold">
                          {analytics.active_users} / {analytics.total_users}
                        </span>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>

              <Col xs={12} md={6}>
                <Card className="border-0 shadow-sm h-100">
                  <Card.Body>
                    <h5 className="mb-3">Growth This Month</h5>
                    <div className="mb-3 pb-3 border-bottom">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">New Users</span>
                        <span className="fw-bold" style={{ color: "#7c3aed" }}>
                          +{analytics.new_users_this_month}
                        </span>
                      </div>
                    </div>
                    <div className="mb-3 pb-3 border-bottom">
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">New Organizations</span>
                        <span className="fw-bold" style={{ color: "#7c3aed" }}>
                          +{analytics.new_orgs_this_month}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-muted">Active Organizations</span>
                        <span className="fw-bold">
                          {analytics.active_organizations} / {analytics.total_organizations}
                        </span>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            <Row className="g-4 mt-1">
              <Col xs={12}>
                <Card className="border-0 shadow-sm">
                  <Card.Body>
                    <h5 className="mb-3">Quick Actions</h5>
                    <div className="d-flex gap-3 flex-wrap">
                      <button
                        className="btn btn-primary"
                        onClick={() => navigate("/super-admin/users")}
                      >
                        <FaUsers className="me-2" />
                        View All Users
                      </button>
                      <button
                        className="btn btn-outline-primary"
                        onClick={() => navigate("/super-admin/organizations")}
                      >
                        <FaBuilding className="me-2" />
                        View Organizations
                      </button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Container>
    </SuperAdminLayout>
  );
}

export default SuperAdminDashboard;
