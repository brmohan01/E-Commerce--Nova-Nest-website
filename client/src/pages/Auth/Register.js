import React, { useState } from "react";
import Layout from "../../components/Layout/Layout";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setErrorMsg("");
      setSuccessMsg("");
      const res = await axios.post("/api/v1/auth/register", {
        name,
        email,
        password,
        phone,
        address,
      });
      setLoading(false);

      if (res && res.data.success) {
        setSuccessMsg(res.data.message || "Registration successful! Redirecting to login...");
        setTimeout(() => navigate("/login"), 1500);
      } else {
        setErrorMsg(res.data?.message || res.data?.error || "Registration failed");
      }
    } catch (error) {
      setLoading(false);
      console.error("Register Error:", error);
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Could not connect to backend server.";
      setErrorMsg(msg);
    }
  };

  return (
    <Layout title="Register - NovaNest">
      <div className="container py-4">
        <div className="auth-split-card">
          <div className="row g-0">
            {/* Left Value Banner */}
            <div className="col-md-5 auth-left-banner">
              <div className="mb-4">
                <i className="fa-solid fa-user-plus display-4 text-warning mb-3"></i>
                <h3 className="fw-bold">Looks like you're new here!</h3>
                <p className="text-white-50">Sign up with your details to get started with seamless shopping experience.</p>
              </div>

              <div className="mt-auto">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <i className="fa-solid fa-tags text-warning fs-4"></i>
                  <div>
                    <strong className="d-block">Exclusive Welcome Coupon</strong>
                    <small className="text-white-50">Get ₹200 off on first order</small>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <i className="fa-solid fa-heart text-warning fs-4"></i>
                  <div>
                    <strong className="d-block">Wishlist &amp; Saved Cards</strong>
                    <small className="text-white-50">Instant checkout experience</small>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Form */}
            <div className="col-md-7 auth-right-form">
              <h4 className="fw-bold text-dark mb-1">Create Account ✨</h4>
              <p className="text-muted small mb-4">Please fill in your details to register.</p>

              {errorMsg && (
                <div className="alert alert-danger rounded-3 small py-2 d-flex align-items-center gap-2 mb-3">
                  <i className="fa-solid fa-circle-exclamation"></i>
                  <div>{errorMsg}</div>
                </div>
              )}

              {successMsg && (
                <div className="alert alert-success rounded-3 small py-2 d-flex align-items-center gap-2 mb-3">
                  <i className="fa-solid fa-circle-check"></i>
                  <div>{successMsg}</div>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label small fw-bold text-muted">FULL NAME</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="form-control"
                      placeholder="Enter your Name"
                      required
                    />

                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-bold text-muted">PHONE NUMBER</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="form-control"
                      placeholder="Enter your number"
                      required
                    />
                  </div>
                </div>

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

                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">PASSWORD</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-control"
                    placeholder="Min 6 characters"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold text-muted">SHIPPING ADDRESS</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="form-control"
                    rows={2}
                    placeholder="Street, City, State, Pincode"
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-warning w-100 py-2.5 fw-bold"
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Registering...
                    </>
                  ) : (
                    "CONTINUE TO SIGN UP"
                  )}
                </button>
              </form>

              <div className="mt-4 pt-3 border-top text-center">
                <span className="text-muted small">Existing User? </span>
                <Link to="/login" className="fw-bold text-primary text-decoration-none small">
                  Log in to your account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Register;
