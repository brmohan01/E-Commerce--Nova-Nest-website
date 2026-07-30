import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import AdminMenu from "./AdminMenu";
import { useAuth } from "../../context/auth";
import axios from "axios";

const AdminOrders = () => {
  const [auth] = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusValues] = useState([
    "Not Processed",
    "Processing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ]);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    if (auth?.token) getAllOrders();
    // eslint-disable-next-line
  }, [auth?.token]);

  const getAllOrders = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/v1/auth/all-orders", {
        headers: { Authorization: auth?.token },
      });
      setLoading(false);
      if (Array.isArray(data)) setOrders(data);
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const { data } = await axios.put(
        `/api/v1/auth/order-status/${orderId}`,
        { status: newStatus },
        { headers: { Authorization: auth?.token } }
      );
      if (data) {
        setToastMessage(`Order status updated to "${newStatus}"`);
        setTimeout(() => setToastMessage(""), 3000);
        getAllOrders();
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Layout title="All Customer Orders - Admin Panel">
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
              <h4 className="fw-bold mb-4 pb-2 border-bottom">
                <i className="fa-solid fa-truck-fast me-2 text-warning"></i> Customer Orders ({orders.length})
              </h4>

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="fa-solid fa-box-open display-4 mb-3 opacity-50"></i>
                  <h5>No orders placed yet.</h5>
                </div>
              ) : (
                <div className="d-flex flex-column gap-4">
                  {orders.map((o, i) => (
                    <div key={o._id} className="border rounded-4 p-4 bg-white shadow-sm">
                      <div className="d-flex flex-wrap align-items-center justify-content-between border-bottom pb-3 mb-3 gap-3">
                        <div>
                          <strong className="d-block text-dark">Order #{o._id.substring(0, 10)}...</strong>
                          <small className="text-muted">
                            Buyer: <strong>{o.buyer?.name || "Customer"}</strong> ({o.buyer?.email || "N/A"})
                          </small>
                        </div>

                        <div className="d-flex align-items-center gap-2">
                          <label className="small text-muted fw-bold mb-0">STATUS:</label>
                          <select
                            value={o.status}
                            onChange={(e) => handleStatusChange(o._id, e.target.value)}
                            className="form-select form-select-sm form-control-luxe fw-bold"
                            style={{ minWidth: "150px" }}
                          >
                            {statusValues.map((s, idx) => (
                              <option key={idx} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="d-flex flex-column gap-2 mb-3">
                        {o.products?.map((item, idx) => (
                          <div key={idx} className="d-flex align-items-center justify-content-between">
                            <div className="d-flex align-items-center gap-3">
                              <img
                                src={item.product?.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=80&auto=format&fit=crop&q=80"}
                                alt={item.product?.name}
                                className="rounded-3"
                                style={{ width: "45px", height: "45px", objectFit: "cover" }}
                              />
                              <div>
                                <h6 className="fw-bold mb-0 small">{item.product?.name || "Product Item"}</h6>
                                <small className="text-muted">Qty: {item.quantity || 1}</small>
                              </div>
                            </div>
                            <span className="fw-bold text-dark">₹{item.price || item.product?.price}</span>
                          </div>
                        ))}
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-3 border-top bg-light rounded-3 px-3 py-2 small">
                        <span>Payment: <strong>{o.payment?.method}</strong> (ID: {o.payment?.transactionId})</span>
                        <span className="fw-bold text-primary fs-6">₹{o.payment?.amount?.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminOrders;
