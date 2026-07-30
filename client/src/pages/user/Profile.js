import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import UserMenu from "./UserMenu";
import { useAuth } from "../../context/auth";
import axios from "axios";

const Profile = () => {
  const [auth, setAuth] = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (auth?.user) {
      const { name, email, phone, address } = auth.user;
      setName(name || "");
      setEmail(email || "");
      setPhone(phone || "");
      setAddress(address || "");
    }
  }, [auth?.user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setSuccessMsg("");
      setErrorMsg("");
      const { data } = await axios.put("/api/v1/auth/profile", {
        name,
        email,
        password,
        phone,
        address,
      });
      setLoading(false);

      if (data?.error) {
        setErrorMsg(data.error);
      } else if (data?.success) {
        setAuth({ ...auth, user: data.updatedUser });
        let ls = localStorage.getItem("auth");
        ls = JSON.parse(ls);
        ls.user = data.updatedUser;
        localStorage.setItem("auth", JSON.stringify(ls));
        setSuccessMsg("Profile updated successfully!");
      }
    } catch (error) {
      setLoading(false);
      setErrorMsg("Error while updating profile");
      console.log(error);
    }
  };

  return (
    <Layout title="Your Profile - NovaNest">
      <div className="container py-4">
        <div className="row g-4">
          <div className="col-lg-3">
            <UserMenu />
          </div>

          <div className="col-lg-9">
            <div className="glass-card">
              <h4 className="fw-bold mb-3 pb-2 border-bottom">
                <i className="fa-solid fa-id-card me-2 text-primary"></i> Edit Profile Information
              </h4>

              {successMsg && (
                <div className="alert alert-success py-2 rounded-3 small mb-3">
                  <i className="fa-solid fa-circle-check me-2"></i> {successMsg}
                </div>
              )}

              {errorMsg && (
                <div className="alert alert-danger py-2 rounded-3 small mb-3">
                  <i className="fa-solid fa-circle-exclamation me-2"></i> {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-dark">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="form-control form-control-luxe"
                      placeholder="Enter your Name"
                      required
                    />

                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-dark">Email Address (Read-only)</label>
                    <input
                      type="email"
                      value={email}
                      className="form-control form-control-luxe bg-light"
                      disabled
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-dark">New Password (Optional)</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="form-control form-control-luxe"
                      placeholder="Leave blank to keep current"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-dark">Phone Contact</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="form-control form-control-luxe"
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold text-dark">Shipping Address</label>
                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="form-control form-control-luxe"
                      rows="3"
                      required
                    ></textarea>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-top text-end">
                  <button type="submit" disabled={loading} className="btn-primary-luxe py-2 px-4">
                    {loading ? "Saving Changes..." : "Save Profile Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
