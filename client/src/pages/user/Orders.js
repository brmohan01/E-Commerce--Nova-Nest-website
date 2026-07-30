import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import UserMenu from "./UserMenu";
import { useAuth } from "../../context/auth";
import { Link } from "react-router-dom";
import axios from "axios";

const Orders = () => {
  const [auth] = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingOrder, setTrackingOrder] = useState(null);

  // Feedback State
  const [feedbackProduct, setFeedbackProduct] = useState(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [feedbackImages, setFeedbackImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    if (auth?.token) getOrders();
    // eslint-disable-next-line
  }, [auth?.token]);

  const getOrders = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/v1/auth/orders", {
        headers: { Authorization: auth?.token },
      });
      setLoading(false);
      if (Array.isArray(data)) {
        setOrders(data);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-success-subtle text-success border-success-subtle";
      case "Out for Delivery":
        return "bg-warning-subtle text-warning border-warning-subtle";
      case "Shipped":
        return "bg-info-subtle text-info border-info-subtle";
      case "Processing":
        return "bg-primary-subtle text-primary border-primary-subtle";
      case "Cancelled":
        return "bg-danger-subtle text-danger border-danger-subtle";
      default:
        return "bg-secondary-subtle text-secondary border-secondary-subtle";
    }
  };

  const getStepIndex = (status) => {
    switch (status) {
      case "Not Processed":
      case "Order Placed":
        return 0;
      case "Processing":
        return 1;
      case "Shipped":
        return 2;
      case "Out for Delivery":
        return 3;
      case "Delivered":
        return 4;
      case "Cancelled":
        return -1;
      default:
        return 1;
    }
  };

  const stages = [
    { title: "Order Placed", icon: "fa-receipt" },
    { title: "Processing", icon: "fa-box" },
    { title: "Shipped", icon: "fa-truck-fast" },
    { title: "Out for Delivery", icon: "fa-motorcycle" },
    { title: "Delivered", icon: "fa-house-circle-check" },
  ];

  // Handle Image Upload File Convert to Base64
  const handleImageFileUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFeedbackImages((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddImageUrl = () => {
    if (imageUrlInput.trim()) {
      setFeedbackImages((prev) => [...prev, imageUrlInput.trim()]);
      setImageUrlInput("");
    }
  };

  const handleRemoveImage = (index) => {
    setFeedbackImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackProduct?.product?._id) return;
    try {
      setSubmittingFeedback(true);
      const { data } = await axios.post(
        `/api/v1/product/review/${feedbackProduct.product._id}`,
        {
          rating: feedbackRating,
          comment: feedbackComment,
          images: feedbackImages,
        },
        { headers: { Authorization: auth?.token } }
      );

      setSubmittingFeedback(false);
      if (data?.success) {
        setToastMessage("Thank you! Your feedback and review have been published.");
        setTimeout(() => setToastMessage(""), 4000);
        setFeedbackProduct(null);
        setFeedbackRating(5);
        setFeedbackComment("");
        setFeedbackImages([]);
      }
    } catch (error) {
      setSubmittingFeedback(false);
      console.log(error);
      alert(error.response?.data?.message || "Error submitting feedback");
    }
  };

  return (
    <Layout title="My Orders & Item Tracking - NovaNest">
      {toastMessage && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1100 }}>
          <div className="toast show bg-success text-white rounded-3 shadow-lg p-3 d-flex align-items-center gap-2">
            <i className="fa-solid fa-circle-check fs-4 me-2"></i>
            <div>{toastMessage}</div>
          </div>
        </div>
      )}

      <div className="container py-4">
        <div className="row g-4">
          <div className="col-lg-3">
            <UserMenu />
          </div>

          <div className="col-lg-9">
            <div className="glass-card p-4 rounded-4">
              <h4 className="fw-bold mb-3 pb-2 border-bottom">
                <i className="fa-solid fa-truck-ramp-box me-2 text-primary"></i> Live Item Tracking & Order History
              </h4>

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading orders...</span>
                  </div>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-5">
                  <div className="d-inline-flex p-4 bg-primary-subtle text-primary rounded-circle mb-3">
                    <i className="fa-solid fa-boxes-packing fs-1"></i>
                  </div>
                  <h4 className="fw-bold">No Orders Placed Yet</h4>
                  <p className="text-muted mb-4" style={{ maxWidth: "420px", margin: "0 auto" }}>
                    You haven't placed any orders yet. Browse our collection, add items to your cart, and complete checkout to see your live order tracking here!
                  </p>
                  <Link to="/" className="btn-primary-luxe">
                    <i className="fa-solid fa-bag-shopping me-2"></i> Start Shopping Now
                  </Link>
                </div>
              ) : (
                <div className="d-flex flex-column gap-4">
                  {orders.map((order) => {
                    const currentStep = getStepIndex(order.status);
                    return (
                      <div key={order._id} className="border rounded-4 p-4 bg-white shadow-sm">
                        {/* Order Header */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between border-bottom pb-3 mb-3 gap-2">
                          <div>
                            <span className="fw-bold text-dark fs-6 me-3">Order ID: #{order._id}</span>
                            <span className="text-muted small me-3">
                              <i className="fa-solid fa-calendar me-1"></i> {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="d-flex align-items-center gap-2">
                            <span className={`badge border px-3 py-2 rounded-pill ${getStatusBadge(order.status)}`}>
                              <i className="fa-solid fa-circle-dot me-1"></i> {order.status}
                            </span>
                            <button
                              onClick={() => setTrackingOrder(order)}
                              className="btn btn-primary btn-sm rounded-pill px-3 fw-bold"
                            >
                              <i className="fa-solid fa-route me-1"></i> Track Order
                            </button>
                          </div>
                        </div>

                        {/* Order Item Tracking Stepper Bar */}
                        {currentStep >= 0 ? (
                          <div className="py-3 px-2 mb-4 bg-light rounded-4 border">
                            <div className="d-flex justify-content-between align-items-center position-relative px-2">
                              {/* Background Line */}
                              <div
                                className="position-absolute top-50 start-0 translate-middle-y bg-secondary-subtle"
                                style={{ height: "4px", width: "100%", zIndex: 1 }}
                              ></div>
                              {/* Active Line */}
                              <div
                                className="position-absolute top-50 start-0 translate-middle-y bg-primary"
                                style={{
                                  height: "4px",
                                  width: `${(currentStep / (stages.length - 1)) * 100}%`,
                                  transition: "width 0.4s ease",
                                  zIndex: 1,
                                }}
                              ></div>

                              {stages.map((stage, sIdx) => {
                                const isPassed = sIdx <= currentStep;
                                return (
                                  <div
                                    key={sIdx}
                                    className="d-flex flex-column align-items-center text-center position-relative"
                                    style={{ zIndex: 2 }}
                                  >
                                    <div
                                      className={`rounded-circle d-flex align-items-center justify-content-center shadow-sm ${
                                        isPassed ? "bg-primary text-white" : "bg-white text-secondary border"
                                      }`}
                                      style={{ width: "38px", height: "38px", fontSize: "0.95rem" }}
                                    >
                                      <i className={`fa-solid ${stage.icon}`}></i>
                                    </div>
                                    <small
                                      className={`mt-2 fw-bold ${
                                        isPassed ? "text-primary" : "text-muted opacity-75"
                                      }`}
                                      style={{ fontSize: "0.75rem" }}
                                    >
                                      {stage.title}
                                    </small>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="alert alert-danger py-2 mb-3 small fw-bold">
                            <i className="fa-solid fa-circle-xmark me-2"></i> This order has been cancelled.
                          </div>
                        )}

                        {/* Order Products List with Feedback Action */}
                        <div className="d-flex flex-column gap-3 mb-3">
                          {order.products?.map((item, idx) => (
                            <div key={idx} className="d-flex flex-wrap align-items-center justify-content-between p-3 border rounded-3 bg-light-subtle">
                              <div className="d-flex align-items-center gap-3">
                                <img
                                  src={item.product?.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&auto=format&fit=crop&q=80"}
                                  alt={item.product?.name || "Product"}
                                  className="rounded-3"
                                  style={{ width: "54px", height: "54px", objectFit: "cover" }}
                                />
                                <div>
                                  <h6 className="fw-bold mb-0 text-dark">{item.product?.name || "Purchased Item"}</h6>
                                  <small className="text-muted d-block">Quantity: {item.quantity || 1} • Unit Price: ₹{item.price || item.product?.price}</small>
                                  <small className="text-success fw-bold d-block mt-1">
                                    <i className="fa-solid fa-truck-ramp-box me-1"></i>
                                    {order.status === "Delivered" ? "Delivered on: " : "Est. Home Delivery: "}
                                    {order.estimatedDeliveryDate
                                      ? new Date(order.estimatedDeliveryDate).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
                                      : new Date(new Date(order.createdAt).getTime() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                                  </small>
                                </div>
                              </div>

                              <div className="d-flex align-items-center gap-2 mt-2 mt-md-0">
                                <span className="fw-bold text-dark me-2">₹{((item.quantity || 1) * (item.price || item.product?.price)).toFixed(2)}</span>
                                {order.status === "Delivered" ? (
                                  <button
                                    onClick={() => setFeedbackProduct({ product: item.product, orderId: order._id })}
                                    className="btn btn-outline-success btn-sm rounded-pill px-3 fw-bold"
                                  >
                                    <i className="fa-solid fa-star me-1 text-warning"></i> Write Feedback
                                  </button>
                                ) : (
                                  <span
                                    className="badge bg-light text-secondary border px-3 py-2 rounded-pill small"
                                    title="Feedback option unlocks once this item is delivered"
                                  >
                                    <i className="fa-solid fa-lock me-1 text-warning"></i> Feedback available after delivery
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Footer Info */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between pt-3 border-top bg-light rounded-3 px-3 py-2 gap-2">
                          <div>
                            <small className="text-muted me-3">
                              Payment: <strong>{order.payment?.method || "Razorpay / Stripe"}</strong>
                            </small>
                            <small className="text-muted">
                              Txn ID: <code>{order.payment?.transactionId || "TXN_ONLINE"}</code>
                            </small>
                          </div>
                          <div className="d-flex align-items-center gap-3">
                            <span className="fw-extrabold fs-5 text-primary">Total: ₹{order.payment?.amount?.toFixed(2)}</span>
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="btn btn-outline-primary btn-sm rounded-pill px-3"
                            >
                              <i className="fa-solid fa-file-invoice me-1"></i> View Invoice
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Item Tracking Modal */}
        {trackingOrder && (
          <div className="modal show d-block tab-modal-backdrop" tabIndex="-1" style={{ backgroundColor: "rgba(15,23,42,0.75)" }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                <div className="modal-header bg-primary text-white p-4 border-0">
                  <div>
                    <h5 className="modal-title fw-bold text-white mb-0">
                      <i className="fa-solid fa-location-dot me-2"></i> Real-time Item Tracking & Status Log
                    </h5>
                    <small className="text-white-50">Order ID: #{trackingOrder._id}</small>
                  </div>
                  <button onClick={() => setTrackingOrder(null)} type="button" className="btn-close btn-close-white"></button>
                </div>

                <div className="modal-body p-4">
                  {/* Carrier Information Box */}
                  <div className="row g-3 mb-4 p-3 bg-light rounded-3 border">
                    <div className="col-md-6">
                      <h6 className="fw-bold small text-muted text-uppercase mb-1">Carrier Partner</h6>
                      <p className="mb-0 fw-bold text-dark"><i className="fa-solid fa-truck-fast me-1 text-primary"></i> NovaNest Express Logistics</p>
                      <small className="text-muted">Tracking Code: <code>NN-TRK-{trackingOrder._id.substring(0, 8).toUpperCase()}</code></small>
                    </div>
                    <div className="col-md-6 text-md-end">
                      <h6 className="fw-bold small text-muted text-uppercase mb-1">Current Status</h6>
                      <span className={`badge border px-3 py-2 rounded-pill ${getStatusBadge(trackingOrder.status)}`}>
                        {trackingOrder.status}
                      </span>
                    </div>
                  </div>

                  {/* Live GPS Pin Location */}
                  {trackingOrder.shippingAddress?.latitude && trackingOrder.shippingAddress?.longitude && (
                    <div className="p-3 mb-4 bg-success-subtle border border-success-subtle rounded-3 d-flex align-items-center justify-content-between">
                      <div>
                        <h6 className="fw-bold text-success mb-1 small">
                          <i className="fa-solid fa-satellite-dish me-1"></i> Customer Live Delivery Coordinates
                        </h6>
                        <small className="text-dark fw-semibold">
                          Latitude: {trackingOrder.shippingAddress.latitude.toFixed(5)}, Longitude: {trackingOrder.shippingAddress.longitude.toFixed(5)}
                        </small>
                      </div>
                      <a
                        href={`https://www.google.com/maps?q=${trackingOrder.shippingAddress.latitude},${trackingOrder.shippingAddress.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-success btn-sm rounded-pill px-3 fw-bold"
                      >
                        <i className="fa-solid fa-map-location-dot me-1"></i> Live Maps
                      </a>
                    </div>
                  )}

                  {/* Visual Stepper Timeline */}
                  <h6 className="fw-bold mb-3">Live Progress Journey</h6>
                  <div className="py-3 px-3 mb-4 bg-white rounded-3 border">
                    <div className="d-flex justify-content-between align-items-center position-relative px-2">
                      <div className="position-absolute top-50 start-0 translate-middle-y bg-secondary-subtle" style={{ height: "4px", width: "100%", zIndex: 1 }}></div>
                      <div
                        className="position-absolute top-50 start-0 translate-middle-y bg-primary"
                        style={{
                          height: "4px",
                          width: `${(getStepIndex(trackingOrder.status) / (stages.length - 1)) * 100}%`,
                          zIndex: 1,
                        }}
                      ></div>

                      {stages.map((st, idx) => {
                        const active = idx <= getStepIndex(trackingOrder.status);
                        return (
                          <div key={idx} className="d-flex flex-column align-items-center text-center position-relative" style={{ zIndex: 2 }}>
                            <div className={`rounded-circle d-flex align-items-center justify-content-center shadow-sm ${active ? "bg-primary text-white" : "bg-white text-secondary border"}`} style={{ width: "36px", height: "36px" }}>
                              <i className={`fa-solid ${st.icon}`}></i>
                            </div>
                            <small className={`mt-2 fw-bold ${active ? "text-primary" : "text-muted"}`} style={{ fontSize: "0.75rem" }}>{st.title}</small>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tracking Log History */}
                  <h6 className="fw-bold mb-3">Item Status Timeline Log</h6>
                  <div className="d-flex flex-column gap-3 p-3 bg-light rounded-3 border" style={{ maxHeight: "250px", overflowY: "auto" }}>
                    {trackingOrder.trackingTimeline && trackingOrder.trackingTimeline.length > 0 ? (
                      trackingOrder.trackingTimeline.slice().reverse().map((log, idx) => (
                        <div key={idx} className="d-flex gap-3 align-items-start border-bottom pb-2">
                          <div className="rounded-circle bg-primary-subtle text-primary p-2 d-flex align-items-center justify-content-center" style={{ width: "32px", height: "32px" }}>
                            <i className="fa-solid fa-clock-rotate-left small"></i>
                          </div>
                          <div>
                            <div className="fw-bold text-dark small">{log.status} - <span className="text-primary">{log.location}</span></div>
                            <p className="mb-0 text-muted small">{log.message}</p>
                            <small className="text-muted" style={{ fontSize: "0.7rem" }}>{new Date(log.updatedAt || Date.now()).toLocaleString()}</small>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-muted small py-2 text-center">
                        Order registered. Items prepared for dispatch at the central hub.
                      </div>
                    )}
                  </div>
                </div>

                <div className="modal-footer border-top p-3 bg-light">
                  <button onClick={() => setTrackingOrder(null)} className="btn btn-secondary rounded-pill px-4">
                    Close Tracking
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Customer Feedback Modal with Images & Text */}
        {feedbackProduct && (
          <div className="modal show d-block tab-modal-backdrop" tabIndex="-1" style={{ backgroundColor: "rgba(15,23,42,0.75)" }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                <div className="modal-header bg-dark text-white p-4 border-0">
                  <div>
                    <h5 className="modal-title fw-bold text-white mb-0">
                      <i className="fa-solid fa-comment-dots text-warning me-2"></i> Customer Feedback & Product Review
                    </h5>
                    <small className="text-muted">Item: {feedbackProduct.product?.name}</small>
                  </div>
                  <button onClick={() => setFeedbackProduct(null)} type="button" className="btn-close btn-close-white"></button>
                </div>

                <form onSubmit={handleFeedbackSubmit}>
                  <div className="modal-body p-4">
                    {/* Item Card */}
                    <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3 mb-4 border">
                      <img
                        src={feedbackProduct.product?.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&auto=format&fit=crop&q=80"}
                        alt={feedbackProduct.product?.name}
                        className="rounded-3"
                        style={{ width: "60px", height: "60px", objectFit: "cover" }}
                      />
                      <div>
                        <h6 className="fw-bold mb-1">{feedbackProduct.product?.name}</h6>
                        <small className="text-muted">Share your genuine experience and photo feedback with other shoppers.</small>
                      </div>
                    </div>

                    {/* Rating Selector */}
                    <div className="mb-4">
                      <label className="form-label fw-bold text-dark small text-uppercase">1. Overall Star Rating</label>
                      <div className="d-flex align-items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setFeedbackRating(star)}
                            className="btn btn-link p-0 border-0 fs-2"
                            style={{ color: star <= feedbackRating ? "#ffc107" : "#e2e8f0" }}
                          >
                            ★
                          </button>
                        ))}
                        <span className="fw-bold text-muted ms-2 small">({feedbackRating} / 5 Stars)</span>
                      </div>
                    </div>

                    {/* Text Feedback */}
                    <div className="mb-4">
                      <label className="form-label fw-bold text-dark small text-uppercase">2. Your Written Feedback & Review</label>
                      <textarea
                        rows={4}
                        required
                        value={feedbackComment}
                        onChange={(e) => setFeedbackComment(e.target.value)}
                        placeholder="What did you like or dislike about this product? How was the delivery condition?"
                        className="form-control rounded-3"
                      />
                    </div>

                    {/* Image Attachments */}
                    <div className="mb-3">
                      <label className="form-label fw-bold text-dark small text-uppercase">3. Attach Product Photos / Images (Optional)</label>
                      <div className="d-flex flex-column gap-3">
                        {/* File Upload Input */}
                        <div>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageFileUpload}
                            className="form-control form-control-sm mb-2"
                          />
                          <small className="text-muted">Upload product photos directly from your device.</small>
                        </div>

                        {/* Image URL Input */}
                        <div className="input-group input-group-sm">
                          <input
                            type="url"
                            value={imageUrlInput}
                            onChange={(e) => setImageUrlInput(e.target.value)}
                            placeholder="Or paste image URL (e.g. https://...)"
                            className="form-control"
                          />
                          <button type="button" onClick={handleAddImageUrl} className="btn btn-outline-dark fw-bold">
                            Add Image URL
                          </button>
                        </div>

                        {/* Image Previews */}
                        {feedbackImages.length > 0 && (
                          <div className="d-flex flex-wrap gap-2 mt-2 p-2 bg-light rounded-3 border">
                            {feedbackImages.map((imgSrc, idx) => (
                              <div key={idx} className="position-relative">
                                <img
                                  src={imgSrc}
                                  alt="Feedback preview"
                                  className="rounded-2 shadow-sm border"
                                  style={{ width: "70px", height: "70px", objectFit: "cover" }}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveImage(idx)}
                                  className="btn btn-danger btn-sm rounded-circle position-absolute top-0 end-0 translate-middle-y p-0 d-flex align-items-center justify-content-center"
                                  style={{ width: "20px", height: "20px", fontSize: "0.6rem" }}
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="modal-footer border-top p-3 bg-light">
                    <button type="button" onClick={() => setFeedbackProduct(null)} className="btn btn-outline-secondary rounded-pill px-4">
                      Cancel
                    </button>
                    <button type="submit" disabled={submittingFeedback} className="btn-primary-luxe py-2 px-4">
                      {submittingFeedback ? "Publishing..." : "Submit Feedback"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Invoice Modal */}
        {selectedOrder && (
          <div className="modal show d-block tab-modal-backdrop" tabIndex="-1" style={{ backgroundColor: "rgba(15,23,42,0.75)" }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                <div className="modal-header bg-dark text-white p-4 border-0">
                  <div>
                    <h5 className="modal-title fw-bold text-white mb-0">NovaNest Official Invoice</h5>
                    <small className="text-muted">Order ID: #{selectedOrder._id}</small>
                  </div>
                  <button onClick={() => setSelectedOrder(null)} type="button" className="btn-close btn-close-white"></button>
                </div>

                <div className="modal-body p-4">
                  <div className="row g-3 mb-4 p-3 bg-light rounded-3 border">
                    <div className="col-md-6">
                      <h6 className="fw-bold small text-muted text-uppercase mb-2">Shipping Address</h6>
                      <p className="mb-0 text-dark fw-bold">{selectedOrder.buyer?.name || auth?.user?.name}</p>
                      <p className="mb-0 text-muted small">{selectedOrder.shippingAddress?.address || "Address"}</p>
                      <p className="mb-0 text-muted small">{selectedOrder.shippingAddress?.city || selectedOrder.shippingAddress?.address || "Location"}, Phone: {selectedOrder.shippingAddress?.phone || "N/A"}</p>

                    </div>

                    <div className="col-md-6 text-md-end">
                      <h6 className="fw-bold small text-muted text-uppercase mb-2">Payment Receipts</h6>
                      <p className="mb-0 text-dark">Method: <strong>{selectedOrder.payment?.method}</strong></p>
                      <p className="mb-0 text-muted small">Transaction ID: <code>{selectedOrder.payment?.transactionId}</code></p>
                      <p className="mb-0 text-muted small">Date: {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                    </div>
                  </div>

                  <h6 className="fw-bold mb-3">Itemized Purchased Products</h6>
                  <div className="table-responsive mb-3">
                    <table className="table table-bordered align-middle mb-0">
                      <thead className="table-light small">
                        <tr>
                          <th>Item</th>
                          <th>Unit Price</th>
                          <th>Qty</th>
                          <th className="text-end">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOrder.products?.map((item, idx) => (
                          <tr key={idx}>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <img
                                  src={item.product?.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=80&auto=format&fit=crop&q=80"}
                                  alt={item.product?.name}
                                  className="rounded-2"
                                  style={{ width: "40px", height: "40px", objectFit: "cover" }}
                                />
                                <span className="fw-bold small">{item.product?.name || "Purchased Product"}</span>
                              </div>
                            </td>
                            <td>₹{item.price || item.product?.price}</td>
                            <td>{item.quantity || 1}</td>
                            <td className="text-end fw-bold">₹{((item.quantity || 1) * (item.price || item.product?.price)).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="d-flex justify-content-between align-items-center p-3 bg-primary-subtle rounded-3 border border-primary-subtle">
                    <span className="fw-bold text-dark">Total Amount Paid:</span>
                    <span className="fw-extrabold fs-4 text-primary">₹{selectedOrder.payment?.amount?.toFixed(2)}</span>
                  </div>
                </div>

                <div className="modal-footer border-top p-3 bg-light">
                  <button onClick={() => window.print()} className="btn btn-outline-secondary rounded-pill px-4">
                    <i className="fa-solid fa-print me-1"></i> Print Invoice
                  </button>
                  <button onClick={() => setSelectedOrder(null)} className="btn-primary-luxe py-2 px-4">
                    Close Invoice
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Orders;
