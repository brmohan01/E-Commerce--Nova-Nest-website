import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import AdminMenu from "./AdminMenu";
import { useAuth } from "../../context/auth";
import axios from "axios";

const AdminTransactions = () => {
  const [auth] = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (auth?.token) fetchTransactions();
    // eslint-disable-next-line
  }, [auth?.token]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/v1/auth/all-transactions", {
        headers: { Authorization: auth?.token },
      });
      if (data?.success) {
        setTransactions(data.transactions);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  const filteredTransactions = transactions.filter((t) => {
    const q = searchQuery.toLowerCase();
    return (
      t.transactionId?.toLowerCase().includes(q) ||
      t.buyer?.name?.toLowerCase().includes(q) ||
      t.buyer?.email?.toLowerCase().includes(q) ||
      t.method?.toLowerCase().includes(q)
    );
  });

  const totalRevenue = transactions.reduce((acc, curr) => acc + (curr.amount || 0), 0);

  return (
    <Layout title="Transaction Logs - Admin Panel">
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
                    <i className="fa-solid fa-receipt me-2 text-danger"></i>
                    Transaction & Payment Log ({transactions.length})
                  </h4>
                  <small className="text-muted">Monitor customer checkout payments, gateway transaction IDs, and revenue logs</small>
                </div>
                <div className="input-group" style={{ maxWidth: "300px" }}>
                  <span className="input-group-text bg-white border-end-0">
                    <i className="fa-solid fa-magnifying-glass text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0 ps-0"
                    placeholder="Search Txn ID, customer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Transaction Summary Cards */}
              <div className="row g-3 mb-4">
                <div className="col-md-4">
                  <div className="p-3 bg-primary bg-opacity-10 rounded-3 border border-primary border-opacity-25">
                    <small className="text-muted fw-bold text-uppercase d-block mb-1">Total Processed Revenue</small>
                    <h3 className="fw-extrabold text-primary mb-0">₹{totalRevenue.toLocaleString()}</h3>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 bg-success bg-opacity-10 rounded-3 border border-success border-opacity-25">
                    <small className="text-muted fw-bold text-uppercase d-block mb-1">Successful Payments</small>
                    <h3 className="fw-extrabold text-success mb-0">{transactions.filter(t => t.success).length}</h3>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 bg-info bg-opacity-10 rounded-3 border border-info border-opacity-25">
                    <small className="text-muted fw-bold text-uppercase d-block mb-1">Avg Transaction Value</small>
                    <h3 className="fw-extrabold text-info mb-0">
                      ₹{transactions.length > 0 ? (totalRevenue / transactions.length).toFixed(0) : 0}
                    </h3>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="fa-solid fa-receipt display-4 mb-3 opacity-50"></i>
                  <h5>No transaction records found matching "{searchQuery}"</h5>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle border-0">
                    <thead className="table-light rounded-3">
                      <tr>
                        <th>Transaction ID</th>
                        <th>Customer / Buyer</th>
                        <th>Payment Method</th>
                        <th>Amount</th>
                        <th>Payment Status</th>
                        <th>Date & Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTransactions.map((t) => (
                        <tr key={t._id}>
                          <td>
                            <code className="fw-bold text-dark">{t.transactionId}</code>
                            <small className="d-block text-muted">Order #{t._id.substring(0, 8)}</small>
                          </td>
                          <td>
                            <strong className="d-block text-dark mb-0">{t.buyer?.name || "Customer"}</strong>
                            <small className="text-muted">{t.buyer?.email || "N/A"}</small>
                          </td>
                          <td>
                            <span className="badge bg-light text-dark border px-2 py-1">
                              <i className="fa-regular fa-credit-card me-1 text-primary"></i>
                              {t.method}
                            </span>
                          </td>
                          <td>
                            <strong className="text-success fs-6">₹{t.amount?.toFixed(2)}</strong>
                          </td>
                          <td>
                            {t.success ? (
                              <span className="badge bg-success-subtle text-success px-3 py-1 rounded-pill fw-bold border border-success-subtle">
                                <i className="fa-solid fa-circle-check me-1"></i> Success
                              </span>
                            ) : (
                              <span className="badge bg-danger-subtle text-danger px-3 py-1 rounded-pill fw-bold border border-danger-subtle">
                                <i className="fa-solid fa-circle-xmark me-1"></i> Pending/Failed
                              </span>
                            )}
                          </td>
                          <td>
                            <small className="text-muted">
                              {t.createdAt ? new Date(t.createdAt).toLocaleString() : "N/A"}
                            </small>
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

export default AdminTransactions;
