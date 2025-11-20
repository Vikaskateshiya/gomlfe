import React, { useState, useEffect } from "react";
import { Container, Table, Form, InputGroup, Button, Badge, Spinner, Alert, Pagination, Modal } from "react-bootstrap";
import { FaSearch, FaUserCircle, FaToggleOn, FaToggleOff } from "react-icons/fa";
import { useNavigate, useSearchParams } from "react-router-dom";
import SuperAdminLayout from "../../Components/Layouts/SuperAdminLayout";
import SuperAdminApi, { User } from "../../Service/SuperAdminApi";
import { toast } from "react-toastify";
import "./AllUsers.css";

function AllUsers() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [limit] = useState(20);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [userToToggle, setUserToToggle] = useState<User | null>(null);
  const [updating, setUpdating] = useState(false);
  const [organizationFilter, setOrganizationFilter] = useState<number | null>(null);
  const [organizationName, setOrganizationName] = useState<string | null>(null);

  // Get organization filter from URL
  useEffect(() => {
    const orgId = searchParams.get('org');
    if (orgId) {
      setOrganizationFilter(parseInt(orgId));
    } else {
      setOrganizationFilter(null);
      setOrganizationName(null);
    }
  }, [searchParams]);

  useEffect(() => {
    loadUsers();
  }, [page, searchTerm, organizationFilter]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        page,
        limit,
        search: searchTerm || undefined,
        organization_id: organizationFilter || undefined,
      };
      const data = await SuperAdminApi.getAllUsers(params);
      setUsers(data.users);
      setTotalUsers(data.total);

      // Extract organization name from first user when filtering
      if (organizationFilter && data.users && data.users.length > 0) {
        setOrganizationName(data.users[0].organization_name || null);
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load users";
      console.error("Error loading users:", err);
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

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      setUpdating(true);
      await SuperAdminApi.updateUserRole(userId, newRole);
      toast.success("User role updated successfully");
      loadUsers();
      setShowEditModal(false);
    } catch (err) {
      console.error("Error updating role:", err);
      toast.error("Failed to update user role");
    } finally {
      setUpdating(false);
    }
  };

  const handleToggleStatus = (user: any) => {
    setUserToToggle(user);
    setShowStatusModal(true);
  };

  const confirmToggleStatus = async () => {
    if (!userToToggle) return;

    try {
      setUpdating(true);
      await SuperAdminApi.updateUserStatus(userToToggle.id, !userToToggle.is_active);
      toast.success(`User ${userToToggle.is_active ? "deactivated" : "activated"} successfully`);
      loadUsers();
      setShowStatusModal(false);
      setUserToToggle(null);
    } catch (err) {
      console.error("Error toggling status:", err);
      toast.error("Failed to update user status");
    } finally {
      setUpdating(false);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "super_admin":
        return "danger";
      case "admin":
        return "primary";
      case "user":
        return "success";
      case "viewer":
        return "secondary";
      default:
        return "secondary";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const totalPages = Math.ceil(totalUsers / limit);

  return (
    <SuperAdminLayout>
      <Container fluid className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="mb-1">All Users</h1>
            <p className="text-muted mb-0">
              {organizationFilter
                ? `Viewing users for: ${organizationName || `Organization ID ${organizationFilter}`}`
                : "Manage users across all organizations"}
            </p>
          </div>
          <div className="d-flex gap-2">
            {organizationFilter && (
              <Button
                variant="outline-secondary"
                onClick={() => {
                  setOrganizationFilter(null);
                  navigate("/super-admin/users");
                }}
              >
                Clear Filter
              </Button>
            )}
            <Button variant="outline-primary" onClick={() => navigate("/super-admin")}>
              Back to Dashboard
            </Button>
          </div>
        </div>

        <div className="bg-white rounded shadow-sm p-4 mb-4">
          <InputGroup className="mb-3">
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search by name, email, or organization..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </InputGroup>

          <div className="text-muted">
            Total Users: <strong>{totalUsers}</strong>
          </div>
        </div>

        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" role="status" variant="primary">
              <span className="visually-hidden">Loading...</span>
            </Spinner>
            <p className="mt-3 text-muted">Loading users...</p>
          </div>
        )}

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
            <button className="btn btn-sm btn-outline-danger ms-2" onClick={loadUsers}>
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
                    <th>User</th>
                    <th>Organization</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Registered</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaUserCircle className="me-2 text-muted" size={24} />
                          <div>
                            <div className="fw-medium">{user.full_name}</div>
                            <div className="text-muted small">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>{user.organization_name}</div>
                        <div className="text-muted small">ID: {user.organization_id}</div>
                      </td>
                      <td>
                        <Badge bg={getRoleBadgeColor(user.role)}>
                          {user.role.replace("_", " ")}
                        </Badge>
                      </td>
                      <td>
                        <Badge bg={user.is_active ? "success" : "secondary"}>
                          {user.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td>{formatDate(user.created_at)}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => {
                              setSelectedUser(user);
                              setShowEditModal(true);
                            }}
                          >
                            Edit Role
                          </Button>
                          <Button
                            size="lg"
                            variant={user.is_active ? "outline-danger" : "outline-success"}
                            onClick={() => handleToggleStatus(user)}
                            title={user.is_active ? "Deactivate User" : "Activate User"}
                          >
                            {user.is_active ? <FaToggleOn size={24} /> : <FaToggleOff size={24} />}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            {/* Mobile Card View */}
            <div className="d-md-none">
              {users.map((user) => (
                <div key={user.id} className="bg-white rounded shadow-sm p-3 mb-3">
                  <div className="d-flex align-items-start mb-3">
                    <FaUserCircle className="me-2 text-muted mt-1" size={32} />
                    <div className="flex-grow-1">
                      <div className="fw-bold">{user.full_name}</div>
                      <div className="text-muted small">{user.email}</div>
                    </div>
                    <div className="d-flex gap-2">
                      <Badge bg={user.is_active ? "success" : "secondary"}>
                        {user.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>

                  <div className="mb-2">
                    <small className="text-muted">Organization:</small>
                    <div>{user.organization_name || "N/A"}</div>
                  </div>

                  <div className="mb-2">
                    <small className="text-muted">Role:</small>
                    <div>
                      <Badge bg={getRoleBadgeColor(user.role)}>
                        {user.role.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>

                  <div className="mb-3">
                    <small className="text-muted">Registered:</small>
                    <div>{formatDate(user.created_at)}</div>
                  </div>

                  <div className="d-flex gap-2">
                    <Button
                      size="sm"
                      variant="outline-primary"
                      className="flex-grow-1"
                      onClick={() => {
                        setSelectedUser(user);
                        setShowEditModal(true);
                      }}
                    >
                      Edit Role
                    </Button>
                    <Button
                      size="lg"
                      variant={user.is_active ? "outline-danger" : "outline-success"}
                      onClick={() => handleToggleStatus(user)}
                      title={user.is_active ? "Deactivate User" : "Activate User"}
                    >
                      {user.is_active ? <FaToggleOn size={24} /> : <FaToggleOff size={24} />}
                    </Button>
                  </div>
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

        {/* Edit Role Modal */}
        <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered className="all-users-modal">
          <Modal.Header closeButton>
            <Modal.Title>Edit User Role</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {selectedUser && (
              <>
                <div className="mb-3">
                  <strong>User:</strong> {selectedUser.full_name}
                </div>
                <div className="mb-3">
                  <strong>Email:</strong> {selectedUser.email}
                </div>
                <div className="mb-3">
                  <strong>Current Role:</strong>{" "}
                  <Badge bg={getRoleBadgeColor(selectedUser.role)}>
                    {selectedUser.role.replace("_", " ")}
                  </Badge>
                </div>
                <Form.Group>
                  <Form.Label>New Role</Form.Label>
                  <Form.Select
                    defaultValue={selectedUser.role}
                    id="role-select"
                    disabled={updating}
                  >
                    <option value="super_admin">Super Admin</option>
                    <option value="admin">Admin</option>
                    <option value="user">User</option>
                    <option value="viewer">Viewer</option>
                  </Form.Select>
                </Form.Group>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)} disabled={updating}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                const roleSelect = document.getElementById("role-select") as HTMLSelectElement;
                if (roleSelect && selectedUser) {
                  const newRole = roleSelect.value;
                  handleUpdateRole(selectedUser.id, newRole);
                }
              }}
              disabled={updating}
            >
              {updating ? "Updating..." : "Update Role"}
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Status Toggle Confirmation Modal */}
        <Modal show={showStatusModal} onHide={() => setShowStatusModal(false)} centered className="all-users-modal">
          <Modal.Header closeButton>
            <Modal.Title>
              {userToToggle?.is_active ? "Deactivate User" : "Activate User"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {userToToggle && (
              <>
                <p>
                  Are you sure you want to{" "}
                  <strong>{userToToggle.is_active ? "deactivate" : "activate"}</strong> this user?
                </p>
                <div className="mb-2">
                  <strong>User:</strong> {userToToggle.full_name}
                </div>
                <div className="mb-2">
                  <strong>Email:</strong> {userToToggle.email}
                </div>
                <div className="mb-3">
                  <strong>Organization:</strong> {userToToggle.organization_name || "N/A"}
                </div>
                {userToToggle.is_active && (
                  <Alert variant="warning" className="mb-0">
                    <small>
                      <strong>Warning:</strong> Deactivating this user will prevent them from logging in
                      and accessing the platform.
                    </small>
                  </Alert>
                )}
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowStatusModal(false)}
              disabled={updating}
            >
              Cancel
            </Button>
            <Button
              variant={userToToggle?.is_active ? "danger" : "success"}
              onClick={confirmToggleStatus}
              disabled={updating}
            >
              {updating
                ? "Processing..."
                : userToToggle?.is_active
                  ? "Deactivate User"
                  : "Activate User"}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </SuperAdminLayout>
  );
}

export default AllUsers;
