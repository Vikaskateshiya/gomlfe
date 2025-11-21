import React, { useState, useEffect } from "react";
import { Container, Table, Form, InputGroup, Button, Badge, Spinner, Alert, Pagination, Card } from "react-bootstrap";
import { FaSearch, FaBuilding, FaUsers } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import SuperAdminLayout from "../../Components/Layouts/SuperAdminLayout";
import SuperAdminApi, { Organization, OrganizationsResponse } from "../../Service/SuperAdminApi";
import { toast } from "react-toastify";

function Organizations() {
  const navigate = useNavigate();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalOrgs, setTotalOrgs] = useState(0);
  const [limit] = useState(20);

  useEffect(() => {
    loadOrganizations();
  }, [page, searchTerm]);

  const loadOrganizations = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        page,
        limit,
        search: searchTerm || undefined,
      };
      const data = await SuperAdminApi.getAllOrganizations(params);
      setOrganizations(data.organizations || []);
      setTotalOrgs(data.total || 0);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load organizations";
      console.error("Error loading organizations:", err);
      setError(errorMessage);
      if ((err as any).response?.status === 403) {
        toast.error("Access denied. Super admin role required.");
        navigate("/home");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1); // Reset to first page on search
  };

  const handleViewOrgUsers = (orgId: number) => {
    // Could navigate to a dedicated org detail page, or show users inline
    navigate(`/super-admin/organizations/${orgId}/users`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const totalPages = Math.ceil(totalOrgs / limit);

  return (
    <SuperAdminLayout>
      <Container fluid className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="mb-1">Organizations</h1>
            <p className="text-muted mb-0">View all organizations on the platform</p>
          </div>
          <Button variant="outline-primary" onClick={() => navigate("/super-admin")}>
            Back to Dashboard
          </Button>
        </div>

        <div className="bg-white rounded shadow-sm p-4 mb-4">
          <InputGroup className="mb-3">
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search by organization name or slug..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </InputGroup>

          <div className="text-muted">
            Total Organizations: <strong>{totalOrgs}</strong>
          </div>
        </div>

        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" role="status" variant="primary">
              <span className="visually-hidden">Loading...</span>
            </Spinner>
            <p className="mt-3 text-muted">Loading organizations...</p>
          </div>
        )}

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
            <button className="btn btn-sm btn-outline-danger ms-2" onClick={loadOrganizations}>
              Retry
            </button>
          </Alert>
        )}

        {!loading && !error && (
          <>
            {/* Desktop Table View */}
            <div className="bg-white rounded shadow-sm d-none d-md-block">
              <Table hover className="mb-0">
                <thead className="bg-light">
                  <tr>
                    <th>Organization</th>
                    <th>Users</th>
                    <th>Active Users</th>
                    <th>Admins</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {organizations.map((org) => (
                    <tr key={org.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaBuilding className="me-2 text-muted" size={20} />
                          <div>
                            <div className="fw-medium">{org.name}</div>
                            <div className="text-muted small">{org.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaUsers className="me-2 text-muted" size={16} />
                          {org.user_count}
                        </div>
                      </td>
                      <td>
                        <Badge bg="success">{org.active_user_count}</Badge>
                      </td>
                      <td>
                        <Badge bg="primary">{org.admin_count}</Badge>
                      </td>
                      <td>
                        <Badge bg={org.is_active ? "success" : "secondary"}>
                          {org.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td>{formatDate(org.created_at)}</td>
                      <td>
                        <Button
                          size="sm"
                          variant="outline-primary"
                          onClick={() => {
                            navigate(`/super-admin/users?org=${org.id}`);
                          }}
                        >
                          View Users
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            {/* Mobile Card View */}
            <div className="d-md-none">
              {organizations.map((org) => (
                <div key={org.id} className="bg-white rounded shadow-sm p-3 mb-3">
                  <div className="d-flex align-items-start mb-3">
                    <FaBuilding className="me-2 text-muted mt-1" size={28} />
                    <div className="flex-grow-1">
                      <div className="fw-bold">{org.name}</div>
                      <div className="text-muted small">{org.slug}</div>
                    </div>
                    <Badge bg={org.is_active ? "success" : "secondary"}>
                      {org.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <small className="text-muted d-block">Total Users</small>
                      <div className="d-flex align-items-center">
                        <FaUsers className="me-2 text-muted" size={14} />
                        <strong>{org.user_count}</strong>
                      </div>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Active Users</small>
                      <div>
                        <Badge bg="success">{org.active_user_count}</Badge>
                      </div>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Admins</small>
                      <div>
                        <Badge bg="primary">{org.admin_count}</Badge>
                      </div>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Created</small>
                      <div className="small">{formatDate(org.created_at)}</div>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="outline-primary"
                    className="w-100"
                    onClick={() => {
                      navigate(`/super-admin/users?org=${org.id}`);
                    }}
                  >
                    View Users
                  </Button>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="d-flex justify-content-center mt-4">
                <Pagination>
                  <Pagination.First onClick={() => setPage(1)} disabled={page === 1} />
                  <Pagination.Prev onClick={() => setPage(page - 1)} disabled={page === 1} />

                  {[...Array(totalPages)].map((_, idx) => {
                    const pageNum = idx + 1;
                    if (
                      pageNum === 1 ||
                      pageNum === totalPages ||
                      (pageNum >= page - 2 && pageNum <= page + 2)
                    ) {
                      return (
                        <Pagination.Item
                          key={pageNum}
                          active={pageNum === page}
                          onClick={() => setPage(pageNum)}
                        >
                          {pageNum}
                        </Pagination.Item>
                      );
                    } else if (pageNum === page - 3 || pageNum === page + 3) {
                      return <Pagination.Ellipsis key={pageNum} disabled />;
                    }
                    return null;
                  })}

                  <Pagination.Next
                    onClick={() => setPage(page + 1)}
                    disabled={page === totalPages}
                  />
                  <Pagination.Last
                    onClick={() => setPage(totalPages)}
                    disabled={page === totalPages}
                  />
                </Pagination>
              </div>
            )}
          </>
        )}
      </Container>
    </SuperAdminLayout>
  );
}

export default Organizations;
