import { useState, useEffect } from "react";
import { useAuth } from "../../context/auth";
import { Outlet, useNavigate } from "react-router-dom";
import axios from "axios";

export default function AdminRoute() {
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const authCheck = async () => {
      try {
        const res = await axios.get("/api/v1/auth/admin-auth", {
          headers: { Authorization: auth?.token },
        });
        if (res.data?.ok) {
          setOk(true);
          // Sync role in frontend context & localStorage if changed in MongoDB
          if (auth?.user && auth.user.role !== 1) {
            const updatedUser = { ...auth.user, role: 1 };
            setAuth((prev) => ({ ...prev, user: updatedUser }));
            const localData = JSON.parse(localStorage.getItem("auth") || "{}");
            localData.user = updatedUser;
            localStorage.setItem("auth", JSON.stringify(localData));
          }
        } else {
          setOk(false);
        }
      } catch (error) {
        setOk(false);
      } finally {
        setLoading(false);
      }
    };

    if (auth?.token) {
      authCheck();
    } else {
      setLoading(false);
      setOk(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth?.token]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 fw-bold text-muted">Verifying Admin Permissions...</p>
        </div>
      </div>
    );
  }

  return ok ? (
    <Outlet />
  ) : (
    <div className="container py-5 text-center">
      <div className="glass-card p-5 rounded-4 shadow-sm mx-auto" style={{ maxWidth: "550px" }}>
        <i className="fa-solid fa-triangle-exclamation text-danger display-3 mb-3"></i>
        <h3 className="fw-bold text-dark mb-2">Access Denied</h3>
        <p className="text-muted mb-4">
          You do not have Administrator privileges to view this section. Please login with an Admin account.
        </p>
        <button onClick={() => navigate("/login")} className="btn btn-primary-luxe px-4 py-2">
          <i className="fa-solid fa-right-to-bracket me-2"></i> Go to Login
        </button>
      </div>
    </div>
  );
}
