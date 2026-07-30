import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import AdminMenu from "./AdminMenu";
import { useAuth } from "../../context/auth";
import { Link } from "react-router-dom";
import axios from "axios";

const AdminDashboard = () => {
  const [auth] = useAuth();
  const [analytics, setAnalytics] = useState({
    usersCount: 0,
    productsCount: 0,
    categoriesCount: 0,
    ordersCount: 0,
    totalRevenue: 0,
    avgOrderValue: 0,
    statusCounts: {
      "Not Processed": 0,
      Processing: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
    },
    topProducts: [],
    recentOrders: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (auth?.token) fetchAnalytics();
    // eslint-disable-next-line
  }, [auth?.token]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/v1/auth/analytics", {
        headers: { Authorization: auth?.token },
      });
      if (data?.success && data?.analytics) {
        setAnalytics(data.analytics);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log("Analytics Error:", error);
    }
  };

  return (
    <Layout title="Admin Analytics & Control Panel - NovaNest">
      <div className="container py-4">
        <div className="row g-4">
          <div className="col-lg-3">
            <AdminMenu />
          </div>

          <div className="col-lg-9">
            {/* Top Bar */}
            <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 pb-2 border-bottom gap-2">
              <div>
                <h3 className="fw-extrabold mb-1">Admin Analytics Dashboard 📊</h3>
                <p className="text-muted mb-0">Welcome back, {auth?.user?.name || "Administrator"}</p>
              </div>
              <span className="badge bg-danger-subtle text-danger px-3 py-2 rounded-pill fw-bold border border-danger-subtle fs-6">
                <i className="fa-solid fa-user-shield me-1"></i> Admin Privileged Access
              </span>
            </div>

            {/* Quick Stats Grid */}
            <div className="row g-4 mb-4">
              <div className="col-md-3 col-sm-6">
                <div className="glass-card p-4 rounded-4 shadow-sm border-start border-4 border-primary h-100">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <small className="text-muted text-uppercase fw-bold">Total Revenue</small>
                      <h3 className="fw-extrabold text-primary mt-1 mb-0">
                        ₹{loading ? "..." : analytics.totalRevenue.toLocaleString()}
                      </h3>
                    </div>
                    <i className="fa-solid fa-indian-rupee-sign fs-1 text-primary opacity-50"></i>
                  </div>
                </div>
              </div>

              <div className="col-md-3 col-sm-6">
                <div className="glass-card p-4 rounded-4 shadow-sm border-start border-4 border-warning h-100">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <small className="text-muted text-uppercase fw-bold">Customer Orders</small>
                      <h3 className="fw-extrabold text-warning mt-1 mb-0">{loading ? "..." : analytics.ordersCount}</h3>
                    </div>
                    <i className="fa-solid fa-cart-check fs-1 text-warning opacity-50"></i>
                  </div>
                </div>
              </div>

              <div className="col-md-3 col-sm-6">
                <div className="glass-card p-4 rounded-4 shadow-sm border-start border-4 border-purple h-100" style={{ borderLeftColor: "#6f42c1" }}>
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <small className="text-muted text-uppercase fw-bold">Registered Users</small>
                      <h3 className="fw-extrabold text-purple mt-1 mb-0" style={{ color: "#6f42c1" }}>
                        {loading ? "..." : analytics.usersCount}
                      </h3>
                    </div>
                    <i className="fa-solid fa-users fs-1 text-purple opacity-50" style={{ color: "#6f42c1" }}></i>
                  </div>
                </div>
              </div>

              <div className="col-md-3 col-sm-6">
                <div className="glass-card p-4 rounded-4 shadow-sm border-start border-4 border-info h-100">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <small className="text-muted text-uppercase fw-bold">Active Products</small>
                      <h3 className="fw-extrabold text-info mt-1 mb-0">{loading ? "..." : analytics.productsCount}</h3>
                    </div>
                    <i className="fa-solid fa-boxes-stacked fs-1 text-info opacity-50"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Status Breakdown & Top Products */}
            <div className="row g-4 mb-4">
              {/* Status Breakdown */}
              <div className="col-md-6">
                <div className="glass-card p-4 rounded-4 shadow-sm h-100">
                  <h5 className="fw-bold mb-3">
                    <i className="fa-solid fa-chart-pie me-2 text-primary"></i> Order Status Distribution
                  </h5>
                  <div className="d-flex flex-column gap-3">
                    <div>
                      <div className="d-flex justify-content-between small fw-bold mb-1">
                        <span>Processing Orders</span>
                        <span className="text-primary">{analytics.statusCounts["Processing"] || 0}</span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-primary"
                          style={{
                            width: `${analytics.ordersCount ? ((analytics.statusCounts["Processing"] || 0) / analytics.ordersCount) * 100 : 0}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="d-flex justify-content-between small fw-bold mb-1">
                        <span>Shipped / In Transit</span>
                        <span className="text-info">{analytics.statusCounts["Shipped"] || 0}</span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-info"
                          style={{
                            width: `${analytics.ordersCount ? ((analytics.statusCounts["Shipped"] || 0) / analytics.ordersCount) * 100 : 0}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="d-flex justify-content-between small fw-bold mb-1">
                        <span>Delivered Orders</span>
                        <span className="text-success">{analytics.statusCounts["Delivered"] || 0}</span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-success"
                          style={{
                            width: `${analytics.ordersCount ? ((analytics.statusCounts["Delivered"] || 0) / analytics.ordersCount) * 100 : 0}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="d-flex justify-content-between small fw-bold mb-1">
                        <span>Cancelled Orders</span>
                        <span className="text-danger">{analytics.statusCounts["Cancelled"] || 0}</span>
                      </div>
                      <div className="progress" style={{ height: "8px" }}>
                        <div
                          className="progress-bar bg-danger"
                          style={{
                            width: `${analytics.ordersCount ? ((analytics.statusCounts["Cancelled"] || 0) / analytics.ordersCount) * 100 : 0}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Top Selling Products */}
              <div className="col-md-6">
                <div className="glass-card p-4 rounded-4 shadow-sm h-100">
                  <h5 className="fw-bold mb-3">
                    <i className="fa-solid fa-trophy me-2 text-warning"></i> Top Selling Items
                  </h5>
                  {analytics.topProducts.length === 0 ? (
                    <p className="text-muted small">No product sales metrics yet.</p>
                  ) : (
                    <ul className="list-group list-group-flush">
                      {analytics.topProducts.map((p, idx) => (
                        <li key={idx} className="list-group-item d-flex justify-content-between align-items-center bg-transparent px-0 py-2">
                          <div className="d-flex align-items-center gap-2">
                            <span className="badge bg-warning text-dark rounded-circle">{idx + 1}</span>
                            <span className="fw-bold text-dark small">{p.name}</span>
                          </div>
                          <span className="badge bg-primary bg-opacity-10 text-primary fw-bold">
                            {p.count} sold (₹{p.revenue})
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions Navigation */}
            <div className="glass-card p-4 rounded-4 shadow-sm">
              <h5 className="fw-bold mb-3">Admin Quick Operations</h5>
              <div className="row g-3">
                <div className="col-md-4">
                  <Link to="/dashboard/admin/users" className="btn btn-outline-purple w-100 p-3 text-start rounded-3 border-secondary-subtle">
                    <i className="fa-solid fa-users fs-4 d-block mb-2 text-purple" style={{ color: "#6f42c1" }}></i>
                    <strong className="d-block text-dark">User Details & Roles</strong>
                    <small className="text-muted">Manage accounts, assign Admin roles</small>
                  </Link>
                </div>
                <div className="col-md-4">
                  <Link to="/dashboard/admin/transactions" className="btn btn-outline-danger w-100 p-3 text-start rounded-3">
                    <i className="fa-solid fa-receipt fs-4 d-block mb-2 text-danger"></i>
                    <strong className="d-block text-dark">Transaction Monitor</strong>
                    <small className="text-muted">Inspect checkout payments & IDs</small>
                  </Link>
                </div>
                <div className="col-md-4">
                  <Link to="/dashboard/admin/orders" className="btn btn-outline-warning w-100 p-3 text-start rounded-3">
                    <i className="fa-solid fa-truck-fast fs-4 d-block mb-2 text-warning"></i>
                    <strong className="d-block text-dark">Fulfill Customer Orders</strong>
                    <small className="text-muted">Update order status & view buyers</small>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
