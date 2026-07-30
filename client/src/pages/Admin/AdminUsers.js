import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import AdminMenu from "./AdminMenu";
import { useAuth } from "../../context/auth";
import axios from "axios";

const AdminUsers = () => {
  const [auth] = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    if (auth?.token) fetchUsers();
    // eslint-disable-next-line
  }, [auth?.token]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/v1/auth/all-users", {
        headers: { Authorization: auth?.token },
      });
      if (data?.success) {
        setUsers(data.users);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const handleRoleToggle = async (userId, currentRole, userName) => {
    const newRole = currentRole === 1 ? 0 : 1;
    const roleName = newRole === 1 ? "Admin" : "User";
    if (!window.confirm(`Are you sure you want to set ${userName}'s role to ${roleName}?`)) {
      return;
    }
    try {
      const { data } = await axios.put(
        `/api/v1/auth/update-user-role/${userId}`,
        { role: newRole },
        { headers: { Authorization: auth?.token } }
      );
      if (data?.success) {
        showToast(`Role updated successfully for ${userName} (${roleName})`);
        fetchUsers();
      }
    } catch (error) {
      console.log(error);
      alert("Failed to update user role");
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
      return;
    }
    try {
      const { data } = await axios.delete(`/api/v1/auth/delete-user/${userId}`, {
        headers: { Authorization: auth?.token },
      });
      if (data?.success) {
        showToast(`User "${userName}" deleted successfully`);
        fetchUsers();
      }
    } catch (error) {
      console.log(error);
      alert("Failed to delete user");
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q)
    );
  });

  return (
    <Layout title="User Management - Admin Panel">
      {toastMessage && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1100 }}>
          <div className="toast show bg-dark text-white rounded-3 shadow-lg p-3 d-flex align-items-center gap-2">
            <i className="fa-solid fa-circle-check text-success fs-4 me-2"></i>
            <div>{toastMessage}</div>
          </div>
        </div>
      )}

      <div className="container py-4">
        <div className="row g-4">
          <div className="col-lg-3">
            <AdminMenu />
          </div>

          <div className="col-lg-9">
            <div className="glass-card p-4 rounded-4 shadow-sm">
              <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 pb-3 border-bottom gap-3">
                <div>
                  <h4 className="fw-bold mb-1">
                    <i className="fa-solid fa-users me-2 text-purple" style={{ color: "#6f42c1" }}></i>
                    Registered User Accounts ({users.length})
                  </h4>
                  <small className="text-muted">Manage system users, assign Admin roles, and view contact details</small>
                </div>
                <div className="input-group" style={{ maxWidth: "300px" }}>
                  <span className="input-group-text bg-white border-end-0">
                    <i className="fa-solid fa-magnifying-glass text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0 ps-0"
                    placeholder="Search name, email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="fa-solid fa-user-slash display-4 mb-3 opacity-50"></i>
                  <h5>No users found matching "{searchQuery}"</h5>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle border-0">
                    <thead className="table-light rounded-3">
                      <tr>
                        <th>User Info</th>
                        <th>Contact & Address</th>
                        <th>Role</th>
                        <th>Joined Date</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u) => (
                        <tr key={u._id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <div
                                className="rounded-circle bg-primary bg-opacity-10 text-primary fw-bold d-flex align-items-center justify-content-center"
                                style={{ width: "40px", height: "40px" }}
                              >
                                {u.name ? u.name.charAt(0).toUpperCase() : "U"}
                              </div>
                              <div>
                                <strong className="d-block text-dark mb-0">{u.name}</strong>
                                <small className="text-muted">{u.email}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="small">
                              <i className="fa-solid fa-phone me-1 text-muted"></i> {u.phone || "N/A"}
                              <br />
                              <i className="fa-solid fa-location-dot me-1 text-muted"></i> {u.address || "N/A"}
                            </div>
                          </td>
                          <td>
                            {u.role === 1 ? (
                              <span className="badge bg-danger-subtle text-danger px-3 py-2 rounded-pill fw-bold border border-danger-subtle">
                                <i className="fa-solid fa-shield-halved me-1"></i> Admin
                              </span>
                            ) : (
                              <span className="badge bg-secondary-subtle text-secondary px-3 py-2 rounded-pill fw-bold border">
                                <i className="fa-solid fa-user me-1"></i> Customer
                              </span>
                            )}
                          </td>
                          <td>
                            <small className="text-muted">
                              {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "N/A"}
                            </small>
                          </td>
                          <td className="text-end">
                            <div className="btn-group btn-group-sm">
                              <button
                                onClick={() => handleRoleToggle(u._id, u.role, u.name)}
                                className={`btn ${u.role === 1 ? "btn-outline-secondary" : "btn-outline-primary"}`}
                                title={u.role === 1 ? "Demote to Customer" : "Promote to Admin"}
                              >
                                <i className={`fa-solid ${u.role === 1 ? "fa-user-minus" : "fa-user-shield"} me-1`}></i>
                                {u.role === 1 ? "Make User" : "Make Admin"}
                              </button>
                              {u._id !== auth?.user?._id && (
                                <button
                                  onClick={() => handleDeleteUser(u._id, u.name)}
                                  className="btn btn-outline-danger"
                                  title="Delete User"
                                >
                                  <i className="fa-solid fa-trash"></i>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminUsers;
