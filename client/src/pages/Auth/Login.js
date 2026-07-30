import React, { useState } from "react";
import Layout from "../../components/Layout/Layout";
import axios from "axios";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../../context/auth";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const [auth, setAuth] = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await axios.post("/api/v1/auth/login", {
        email,
        password,
      });
      setLoading(false);

      if (res && res.data.success) {
        setAuth({
          ...auth,
          user: res.data.user,
          token: res.data.token,
        });
        localStorage.setItem("auth", JSON.stringify(res.data));
        navigate(location.state || "/");
      } else {
        setErrorMsg(res.data?.message || res.data?.error || "Invalid credentials");
      }
    } catch (error) {
      setLoading(false);
      console.error("Login Error:", error);
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Could not connect to backend server.";
      setErrorMsg(msg);
    }
  };

  return (
    <Layout title="Login - NovaNest">
      <div className="container py-4">
        <div className="auth-split-card">
          <div className="row g-0">
            {/* Left Value Banner */}
            <div className="col-md-5 auth-left-banner">
              <div className="mb-4">
                <i className="fa-solid fa-bag-shopping display-4 text-warning mb-3"></i>
                <h3 className="fw-bold">Login to NovaNest</h3>
                <p className="text-white-50">Get access to your Orders, Wishlist, Recommendations, and Express Delivery updates.</p>
              </div>

              <div className="mt-auto">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <i className="fa-solid fa-truck-fast text-warning fs-4"></i>
                  <div>
                    <strong className="d-block">Fast Nationwide Shipping</strong>
                    <small className="text-white-50">Track orders in real time</small>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <i className="fa-solid fa-shield-halved text-warning fs-4"></i>
                  <div>
                    <strong className="d-block">100% Safe Payments</strong>
                    <small className="text-white-50">Encrypted checkout</small>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Form */}
            <div className="col-md-7 auth-right-form">
              <h4 className="fw-bold text-dark mb-1">Welcome Back 👋</h4>
              <p className="text-muted small mb-4">Please enter your account details to log in.</p>

              {errorMsg && (
                <div className="alert alert-danger rounded-3 small py-2 d-flex align-items-center gap-2 mb-3">
                  <i className="fa-solid fa-circle-exclamation"></i>
                  <div>{errorMsg}</div>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">EMAIL ADDRESS</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-control"
                    placeholder="name@example.com"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold text-muted">PASSWORD</label>
                  <div className="input-group">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="form-control"
                      placeholder="Enter password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="btn btn-outline-secondary"
                    >
                      <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary w-100 py-2.5 fw-bold"
                  style={{ backgroundColor: "var(--flipkart-blue)", borderColor: "var(--flipkart-blue)" }}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Signing In...
                    </>
                  ) : (
                    "CONTINUE TO SHOPPING"
                  )}
                </button>
              </form>

              <div className="mt-4 pt-3 border-top text-center">
                <span className="text-muted small">New to NovaNest? </span>
                <Link to="/register" className="fw-bold text-primary text-decoration-none small">
                  Create an account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Login;
