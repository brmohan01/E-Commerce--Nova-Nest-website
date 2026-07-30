import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import UserMenu from "./UserMenu";
import { useAuth } from "../../context/auth";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const [auth] = useAuth();
  const [orderCount, setOrderCount] = useState(0);

  useEffect(() => {
    const storageKey = auth?.user?._id ? `orders_${auth.user._id}` : "my_orders";
    const userOrders = JSON.parse(localStorage.getItem(storageKey) || "[]");
    setOrderCount(userOrders.length);
  }, [auth?.user?._id]);

  return (
    <Layout title="User Dashboard - NovaNest">
      <div className="container py-4">
        <div className="row g-4">
          <div className="col-lg-3">
            <UserMenu />
          </div>

          <div className="col-lg-9">
            {/* User Banner */}
            <div className="glass-card mb-4 bg-primary text-white p-4" style={{ background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)" }}>
              <div className="d-flex align-items-center gap-3">
                <div className="bg-white text-primary rounded-circle p-3 fs-2 fw-bold d-flex align-items-center justify-content-center" style={{ width: "64px", height: "64px" }}>
                  {auth?.user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <h3 className="fw-bold mb-1">Hello, {auth?.user?.name || "Valued Customer"}!</h3>
                  <p className="mb-0 text-white-50">{auth?.user?.email}</p>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <div className="glass-card text-center py-4">
                  <i className="fa-solid fa-box-open text-primary fs-2 mb-2"></i>
                  <h3 className="fw-bold mb-0">{orderCount}</h3>
                  <span className="text-muted small">Total Placed Orders</span>
                </div>
              </div>

              <div className="col-md-4">
                <div className="glass-card text-center py-4">
                  <i className="fa-solid fa-truck-ramp-box text-warning fs-2 mb-2"></i>
                  <h3 className="fw-bold mb-0">{orderCount > 0 ? 1 : 0}</h3>
                  <span className="text-muted small">Active Shipment</span>
                </div>
              </div>

              <div className="col-md-4">
                <div className="glass-card text-center py-4">
                  <i className="fa-solid fa-shield-halved text-success fs-2 mb-2"></i>
                  <h3 className="fw-bold mb-0">Active</h3>
                  <span className="text-muted small">Account Status</span>
                </div>
              </div>
            </div>

            {/* Account Details Card */}
            <div className="glass-card">
              <h5 className="fw-bold mb-3 pb-2 border-bottom">Account Summary</h5>
              <div className="row g-3">
                <div className="col-md-6">
                  <p className="mb-1 text-muted small">Full Name</p>
                  <p className="fw-bold text-dark">{auth?.user?.name}</p>
                </div>
                <div className="col-md-6">
                  <p className="mb-1 text-muted small">Email Address</p>
                  <p className="fw-bold text-dark">{auth?.user?.email}</p>
                </div>
                <div className="col-md-6">
                  <p className="mb-1 text-muted small">Phone Contact</p>
                  <p className="fw-bold text-dark">{auth?.user?.phone || "Not provided"}</p>
                </div>
                <div className="col-md-6">
                  <p className="mb-1 text-muted small">Shipping Address</p>
                  <p className="fw-bold text-dark">{auth?.user?.address || "Not provided"}</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-top text-end">
                <Link to="/dashboard/user/profile" className="btn-primary-luxe btn-sm">
                  <i className="fa-solid fa-pen-to-square me-1"></i> Edit Profile
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
