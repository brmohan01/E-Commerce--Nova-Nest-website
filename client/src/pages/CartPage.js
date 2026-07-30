import React, { useState } from "react";
import Layout from "./../components/Layout/Layout";
import { useCart } from "../context/cart";
import { useAuth } from "../context/auth";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const CartPage = () => {
  const [auth, setAuth] = useAuth();
  const [cart, setCart] = useCart();
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponSuccess, setCouponSuccess] = useState("");
  const [couponError, setCouponError] = useState("");

  // Payment Modal States
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("Razorpay");
  const [razorpayOption, setRazorpayOption] = useState("UPI");
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvc, setCardCvc] = useState("123");
  const [address, setAddress] = useState(auth?.user?.address || "");
  const [city, setCity] = useState(auth?.user?.city || auth?.user?.address || "");
  const [phone, setPhone] = useState(auth?.user?.phone || "9876543210");
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [lastOrderId, setLastOrderId] = useState("");
  const [resendingType, setResendingType] = useState("");
  const [notificationMsg, setNotificationMsg] = useState("");
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [liveLocationData, setLiveLocationData] = useState(null);
  const navigate = useNavigate();

  const handleGetLiveLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
          const data = await res.json();
          setDetectingLocation(false);
          if (data && data.address) {
            const road = data.address.road || data.address.suburb || data.address.neighbourhood || "";
            const cityVal = data.address.city || data.address.town || data.address.village || data.address.county || data.address.state || road || "Madanapalle";
            const postcode = data.address.postcode || "517325";
            const fullAdd = [road, data.address.suburb, data.address.city_district].filter(Boolean).join(", ") || data.display_name;

            setAddress(fullAdd || `GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
            setCity(cityVal);

            setLiveLocationData({
              latitude: lat,
              longitude: lng,
              liveLocation: data.display_name || `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`,
              postalCode: postcode,
            });
          } else {
            setAddress(`Live GPS Location (${lat.toFixed(5)}, ${lng.toFixed(5)})`);
            setLiveLocationData({ latitude: lat, longitude: lng, liveLocation: `Lat: ${lat}, Lng: ${lng}` });
          }
        } catch (err) {
          setDetectingLocation(false);
          setAddress(`Live GPS Location (${lat.toFixed(5)}, ${lng.toFixed(5)})`);
          setLiveLocationData({ latitude: lat, longitude: lng, liveLocation: `Lat: ${lat}, Lng: ${lng}` });
        }
      },
      (error) => {
        setDetectingLocation(false);
        alert("Unable to detect your location. Please check browser permissions.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleResendNotification = async (type) => {
    try {
      setResendingType(type);
      setNotificationMsg("");
      const { data } = await axios.post(
        "/api/v1/product/order/resend-notification",
        { orderId: lastOrderId, type },
        { headers: { Authorization: auth?.token || JSON.parse(localStorage.getItem("auth"))?.token } }
      );
      setResendingType("");

      if (type === "whatsapp") {
        const rawNum = (phone || "").replace(/[^\d]/g, "") || "919876543210";
        const formattedNum = rawNum.length === 10 ? "91" + rawNum : rawNum;
        const waUrl = `https://api.whatsapp.com/send?phone=${formattedNum}&text=${encodeURIComponent(`🛒 Order Confirmation - NovaNest\n\nHello! My order #${lastOrderId} for ₹${grandTotal.toFixed(2)} has been placed successfully!\n\nStatus: Processing\nShipping to: ${address}, ${city}`)}`;
        window.open(waUrl, "_blank");
        setNotificationMsg(`💬 WhatsApp opened! Check your WhatsApp window to send message to ${phone || "your phone"}.`);
      } else if (type === "email") {
        if (data?.result?.simulated) {
          setNotificationMsg(`✉️ Email Simulation triggered for ${auth?.user?.email || "customer@example.com"}! Add SMTP credentials in .env to send real inbox emails.`);
        } else {
          setNotificationMsg(`✉️ Email Confirmation sent to ${auth?.user?.email || "your email"}!`);
        }
      } else if (type === "sms") {
        if (data?.result?.simulated) {
          setNotificationMsg(`📱 Phone SMS Simulation triggered for ${phone || "mobile number"}! Add Twilio credentials in .env to send real mobile SMS.`);
        } else {
          setNotificationMsg(`📱 Phone SMS sent to ${phone || "your mobile phone"}!`);
        }
      }
    } catch (err) {
      setResendingType("");
      if (type === "whatsapp") {
        const rawNum = (phone || "").replace(/[^\d]/g, "") || "919876543210";
        const formattedNum = rawNum.length === 10 ? "91" + rawNum : rawNum;
        const waUrl = `https://api.whatsapp.com/send?phone=${formattedNum}&text=${encodeURIComponent(`🛒 Order Confirmation - NovaNest\n\nHello! My order #${lastOrderId} for ₹${grandTotal.toFixed(2)} has been placed successfully!`)}`;
        window.open(waUrl, "_blank");
      }
      setNotificationMsg(`✅ Notification (${type.toUpperCase()}) triggered! Add .env credentials for live SMS/Email dispatch.`);
    }
  };

  // Price calculations
  const cartSubtotal = cart.reduce((acc, item) => acc + item.price * (item.cartQuantity || item.quantity || 1), 0);
  const totalMrp = Math.round(cartSubtotal * 1.25);
  const totalDiscountOnMrp = totalMrp - cartSubtotal;
  const shippingFee = cartSubtotal > 1500 || cart.length === 0 ? 0 : 99.0;
  const grandTotal = Math.max(0, cartSubtotal + shippingFee - discount);

  // Quantity Handlers
  const handleQuantityChange = (id, delta) => {
    let updatedCart = cart.map((item) => {
      if (item._id === id) {
        const currentQty = item.cartQuantity || item.quantity || 1;
        const newQty = currentQty + delta;
        return newQty > 0 ? { ...item, cartQuantity: newQty, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean);

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  const handleRemoveItem = (id) => {
    let updatedCart = cart.filter((item) => item._id !== id);
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  // apply coupon
  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (coupon.toUpperCase() === "NOVANEST20" || coupon.toUpperCase() === "LUXE20") {
      setDiscount(200);
      setCouponSuccess("Coupon applied! ₹200 discount.");
      setCouponError("");
    } else {
      setCouponError("Invalid coupon code. Try NOVANEST20");
    }
  };

  const handleOpenCheckoutModal = () => {
    if (!auth?.token) {
      const guestAuth = {
        user: {
          _id: "guest_" + Math.random().toString(36).substr(2, 9),
          name: "Valued Customer",
          email: "customer@novanest.com",
          phone: "9876543210",
          address: address || city || "Location Address",

        },
        token: "guest_token_" + Date.now(),
      };
      setAuth(guestAuth);
      localStorage.setItem("auth", JSON.stringify(guestAuth));
    }
    setShowPaymentModal(true);
  };

  const handleProcessPayment = async (e) => {
    e.preventDefault();
    try {
      setLoadingPayment(true);

      let txnId = "";
      if (paymentMethod === "Razorpay") {
        txnId = "pay_rzp_" + Math.random().toString(36).substr(2, 9).toUpperCase();
      } else if (paymentMethod === "Stripe") {
        txnId = "pi_str_" + Math.random().toString(36).substr(2, 9).toUpperCase();
      } else {
        txnId = "COD_TXN_" + Math.random().toString(36).substr(2, 9).toUpperCase();
      }

      const { data } = await axios.post(
        "/api/v1/product/order/create",
        {
          cart,
          paymentMethod: paymentMethod === "COD" ? "Cash on Delivery" : paymentMethod,
          transactionId: txnId,
          shippingAddress: { address, city, phone },
          totalAmount: grandTotal,
        },
        { headers: { Authorization: auth?.token || JSON.parse(localStorage.getItem("auth"))?.token } }
      );
      setLoadingPayment(false);

      if (data?.success) {
        setShowPaymentModal(false);
        setLastOrderId(data?.order?._id || "ORD-" + Math.floor(100000 + Math.random() * 900000));
        setCheckoutSuccess(true);
      } else {
        alert(data?.message || "Failed to place order. Please try again.");
      }
    } catch (error) {
      setLoadingPayment(false);
      console.log(error);
      alert(error?.response?.data?.message || "Error placing order. Please check connection and try again.");
    }
  };

  const handleClearCartAndComplete = () => {
    setCart([]);
    localStorage.removeItem("cart");
    setCheckoutSuccess(false);
    navigate("/dashboard/user/orders");
  };

  return (
    <Layout title="Shopping Cart - NovaNest">
      <div className="container py-4">
        {/* Header Breadcrumb */}
        <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom">
          <div>
            <h3 className="fw-bold mb-1" style={{ fontFamily: "var(--font-heading)" }}>
              My Shopping Cart ({cart.length})
            </h3>
            <p className="text-muted small mb-0">
              {cart.length ? "Items saved in your basket are ready for express delivery." : "Your shopping cart is currently empty."}
            </p>
          </div>
          {cart.length > 0 && (
            <button
              onClick={() => {
                setCart([]);
                localStorage.removeItem("cart");
              }}
              className="btn btn-outline-danger btn-sm rounded-2 px-3"
            >
              <i className="fa-solid fa-trash me-1"></i> Empty Cart
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3 p-5 text-center shadow-sm my-4">
            <i className="fa-solid fa-cart-shopping text-muted display-2 mb-3" style={{ opacity: 0.3 }}></i>
            <h4 className="fw-bold text-dark">Your Cart is Empty!</h4>
            <p className="text-muted mb-4">Explore our top deals and add items to your cart.</p>
            <Link to="/" className="btn btn-warning btn-lg fw-bold px-4 py-2" style={{ borderRadius: "6px" }}>
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {/* Left Column: Cart Items List */}
            <div className="col-lg-8">
              {cart.map((p) => {
                const qty = p.cartQuantity || p.quantity || 1;
                const itemMrp = Math.round(p.price * 1.25);

                return (
                  <div key={p._id} className="cart-item-card shadow-sm">
                    <img
                      src={p.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=120&auto=format&fit=crop&q=80"}
                      alt={p.name}
                      className="cart-item-img border"
                    />
                    <div className="flex-grow-1">
                      <div className="text-uppercase small fw-bold text-muted">{p.brand || p.category?.name || "NovaNest"}</div>
                      <h6 className="fw-bold text-dark mb-2">{p.name}</h6>

                      <div className="d-flex align-items-baseline gap-2 mb-1">
                        <span className="fw-bold fs-5 text-dark">₹{p.price?.toLocaleString()}</span>
                        <span className="text-muted small text-decoration-line-through">₹{itemMrp.toLocaleString()}</span>
                        <span className="text-success small fw-bold">20% Off</span>
                      </div>

                      <div className="small text-success fw-semibold mb-2">
                        <i className="fa-solid fa-truck-fast me-1"></i>
                        Est. Delivery by <strong>{new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</strong>
                      </div>

                      <div className="d-flex align-items-center justify-content-between mt-3">
                        {/* Quantity Controls */}
                        <div className="d-flex align-items-center gap-2">
                          <span className="small text-muted me-1">Qty:</span>
                          <button
                            onClick={() => handleQuantityChange(p._id, -1)}
                            className="cart-qty-btn"
                          >
                            -
                          </button>
                          <span className="fw-bold px-2">{qty}</span>
                          <button
                            onClick={() => handleQuantityChange(p._id, 1)}
                            className="cart-qty-btn"
                          >
                            +
                          </button>
                        </div>

                        {/* Remove Action */}
                        <button
                          onClick={() => handleRemoveItem(p._id)}
                          className="btn btn-link text-danger p-0 text-decoration-none fw-bold small"
                        >
                          <i className="fa-solid fa-trash-can me-1"></i> REMOVE
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Column: Amazon/Flipkart Sticky Price Details Summary */}
            <div className="col-lg-4">
              <div className="cart-summary-card">
                <div className="cart-summary-title">Price Details</div>

                <div className="cart-summary-row">
                  <span>Price ({cart.length} items)</span>
                  <span>₹{totalMrp.toLocaleString()}</span>
                </div>

                <div className="cart-summary-row text-success fw-semibold">
                  <span>Discount on MRP</span>
                  <span>-₹{totalDiscountOnMrp.toLocaleString()}</span>
                </div>

                <div className="cart-summary-row">
                  <span>Delivery Charges</span>
                  <span>{shippingFee === 0 ? <strong className="text-success">FREE</strong> : `₹${shippingFee}`}</span>
                </div>

                {discount > 0 && (
                  <div className="cart-summary-row text-success fw-bold">
                    <span>Coupon Discount</span>
                    <span>-₹{discount}</span>
                  </div>
                )}

                {/* Coupon Input */}
                <form onSubmit={handleApplyCoupon} className="mt-3 mb-3">
                  <div className="input-group">
                    <input
                      type="text"
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value)}
                      className="form-control form-control-sm border-secondary-subtle"
                      placeholder="Coupon (Try NOVANEST20)"
                    />
                    <button className="btn btn-outline-dark btn-sm fw-bold" type="submit">
                      Apply
                    </button>
                  </div>
                  {couponError && <small className="text-danger mt-1 d-block">{couponError}</small>}
                  {couponSuccess && <small className="text-success mt-1 d-block">{couponSuccess}</small>}
                </form>

                <div className="cart-summary-total">
                  <span>Total Amount</span>
                  <span className="text-primary">₹{grandTotal.toLocaleString()}</span>
                </div>

                <div className="text-success small fw-bold mt-2">
                  <i className="fa-solid fa-circle-check me-1"></i>
                  You will save ₹{(totalDiscountOnMrp + discount).toLocaleString()} on this order
                </div>

                <button
                  onClick={handleOpenCheckoutModal}
                  className="btn-checkout"
                >
                  PROCEED TO CHECKOUT
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Multi-Gateway Checkout Modal */}
        {showPaymentModal && (
          <div className="modal show d-block tab-modal-backdrop" tabIndex="-1" style={{ backgroundColor: "rgba(15,23,42,0.75)" }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content rounded-3 border-0 shadow-lg overflow-hidden">
                <div className="modal-header bg-dark text-white p-4 border-0">
                  <div className="d-flex align-items-center gap-2">
                    <i className="fa-solid fa-shield-halved text-warning fs-4"></i>
                    <h5 className="modal-title fw-bold mb-0 text-white">NovaNest Checkout &amp; Payment</h5>
                  </div>
                  <button onClick={() => setShowPaymentModal(false)} type="button" className="btn-close btn-close-white"></button>
                </div>

                <form onSubmit={handleProcessPayment}>
                  <div className="modal-body p-4">
                    <div className="row g-4">
                      {/* Gateway Selection */}
                      <div className="col-md-6">
                        <h6 className="fw-bold mb-3 text-uppercase small text-muted">1. Select Payment Gateway</h6>
                        <div className="d-flex flex-column gap-2 mb-4">
                          <label className={`p-3 rounded-3 border d-flex align-items-center cursor-pointer transition-all ${paymentMethod === "Razorpay" ? "border-primary bg-primary-subtle shadow-sm" : "bg-white"}`}>
                            <input
                              type="radio"
                              name="payment"
                              value="Razorpay"
                              checked={paymentMethod === "Razorpay"}
                              onChange={(e) => setPaymentMethod(e.target.value)}
                              className="me-3"
                            />
                            <div>
                              <strong className="d-block text-dark"><i className="fa-solid fa-bolt text-primary me-1"></i> Razorpay Gateway</strong>
                              <small className="text-muted">UPI (GPay/PhonePe), NetBanking, Cards</small>
                            </div>
                          </label>

                          <label className={`p-3 rounded-3 border d-flex align-items-center cursor-pointer transition-all ${paymentMethod === "Stripe" ? "border-primary bg-primary-subtle shadow-sm" : "bg-white"}`}>
                            <input
                              type="radio"
                              name="payment"
                              value="Stripe"
                              checked={paymentMethod === "Stripe"}
                              onChange={(e) => setPaymentMethod(e.target.value)}
                              className="me-3"
                            />
                            <div>
                              <strong className="d-block text-dark"><i className="fa-solid fa-credit-card text-info me-1"></i> Stripe Instant Payment</strong>
                              <small className="text-muted">Visa, Mastercard, Amex, Apple Pay</small>
                            </div>
                          </label>

                          <label className={`p-3 rounded-3 border d-flex align-items-center cursor-pointer transition-all ${paymentMethod === "COD" ? "border-primary bg-primary-subtle shadow-sm" : "bg-white"}`}>
                            <input
                              type="radio"
                              name="payment"
                              value="COD"
                              checked={paymentMethod === "COD"}
                              onChange={(e) => setPaymentMethod(e.target.value)}
                              className="me-3"
                            />
                            <div>
                              <strong className="d-block text-dark"><i className="fa-solid fa-hand-holding-dollar text-success me-1"></i> Cash on Delivery</strong>
                              <small className="text-muted">Pay cash upon doorstep delivery</small>
                            </div>
                          </label>
                        </div>

                        {/* Gateway Options */}
                        {paymentMethod === "Razorpay" && (
                          <div className="p-3 bg-light rounded-3 border mb-3">
                            <label className="form-label text-muted small fw-bold mb-2">RAZORPAY PAYMENT OPTION</label>
                            <select
                              value={razorpayOption}
                              onChange={(e) => setRazorpayOption(e.target.value)}
                              className="form-select"
                            >
                              <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                              <option value="NetBanking">NetBanking (SBI, HDFC, ICICI, Axis)</option>
                              <option value="Card">Debit / Credit Card</option>
                            </select>
                          </div>
                        )}

                        {paymentMethod === "Stripe" && (
                          <div className="p-3 bg-light rounded-3 border mb-3">
                            <label className="form-label text-muted small fw-bold mb-1">STRIPE CARD DETAILS</label>
                            <input
                              type="text"
                              required
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              placeholder="Card Number"
                              className="form-control mb-2"
                            />
                            <div className="row g-2">
                              <div className="col-6">
                                <input
                                  type="text"
                                  required
                                  value={cardExpiry}
                                  onChange={(e) => setCardExpiry(e.target.value)}
                                  placeholder="MM/YY"
                                  className="form-control"
                                />
                              </div>
                              <div className="col-6">
                                <input
                                  type="password"
                                  required
                                  value={cardCvc}
                                  onChange={(e) => setCardCvc(e.target.value)}
                                  placeholder="CVC"
                                  className="form-control"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Delivery Address Details */}
                      <div className="col-md-6">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <h6 className="fw-bold mb-0 text-uppercase small text-muted">2. Shipping Destination</h6>
                          <button
                            type="button"
                            onClick={handleGetLiveLocation}
                            disabled={detectingLocation}
                            className="btn btn-outline-primary btn-sm rounded-pill fw-bold"
                            style={{ fontSize: "0.75rem" }}
                          >
                            {detectingLocation ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                                Detecting GPS...
                              </>
                            ) : (
                              <>
                                <i className="fa-solid fa-location-crosshairs me-1 text-danger"></i> Use My Live Location
                              </>
                            )}
                          </button>
                        </div>

                        {liveLocationData && (
                          <div className="alert alert-success py-1.5 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                            <i className="fa-solid fa-satellite text-success"></i>
                            <span className="fw-bold" style={{ fontSize: "0.75rem" }}>
                              Live Location Captured: Lat {liveLocationData.latitude?.toFixed(4)}, Lng {liveLocationData.longitude?.toFixed(4)}
                            </span>
                          </div>
                        )}

                        <div className="mb-3">
                          <label className="form-label text-muted small fw-bold">STREET ADDRESS / LOCATION</label>
                          <input
                            type="text"
                            required
                            value={address}
                            onChange={(e) => {
                              const val = e.target.value;
                              setAddress(val);
                              if (!city || city === address) {
                                setCity(val);
                              }
                            }}
                            className="form-control"
                            placeholder="Enter location / street address (e.g. Madanapalle)"
                          />
                        </div>
                        <div className="row g-2 mb-3">
                          <div className="col-6">
                            <label className="form-label text-muted small fw-bold">CITY / LOCATION</label>
                            <input
                              type="text"
                              required
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              className="form-control"
                              placeholder="City / Location (e.g. Madanapalle)"
                            />
                          </div>

                          <div className="col-6">
                            <label className="form-label text-muted small fw-bold">PHONE NUMBER</label>
                            <input
                              type="text"
                              required
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className="form-control"
                            />
                          </div>
                        </div>

                        <div className="p-3 bg-light rounded-3 border">
                          <div className="d-flex justify-content-between align-items-center">
                            <span className="text-muted fw-bold">Total Amount Payable:</span>
                            <span className="text-primary fw-extrabold fs-4">₹{grandTotal.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="modal-footer border-top p-3 bg-light">
                    <button type="button" onClick={() => setShowPaymentModal(false)} className="btn btn-outline-secondary rounded-2 px-4">
                      Cancel
                    </button>
                    <button type="submit" disabled={loadingPayment} className="btn btn-warning fw-bold px-4 py-2">
                      {loadingPayment ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Processing Order...
                        </>
                      ) : (
                        `Pay ₹${grandTotal.toLocaleString()} & Confirm Order`
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Order Placed Success Modal */}
        {checkoutSuccess && (
          <div className="modal show d-block tab-modal-backdrop" tabIndex="-1" style={{ backgroundColor: "rgba(15,23,42,0.85)", backdropFilter: "blur(8px)" }}>
            <div className="modal-dialog modal-dialog-centered modal-md">
              <div className="modal-content rounded-3 border-0 shadow-lg overflow-hidden position-relative">
                <div className="bg-success text-white p-4 text-center border-0 position-relative">
                  <div className="d-inline-flex p-3 bg-white text-success rounded-circle shadow-lg mb-2">
                    <i className="fa-solid fa-check display-4 fw-bold"></i>
                  </div>
                  <h3 className="fw-bold text-white mb-0">Order Placed Successfully! 🎉</h3>
                  <small className="text-white-50">Thank you for shopping with NovaNest</small>
                </div>

                <div className="modal-body p-4 text-center">
                  <p className="text-muted mb-4">
                    Your order <strong className="text-dark">#{lastOrderId}</strong> has been confirmed and registered.
                  </p>

                  {notificationMsg && (
                    <div className="alert alert-success py-2 px-3 small rounded-3 mb-3 text-start d-flex align-items-center justify-content-between">
                      <span>{notificationMsg}</span>
                      <button type="button" className="btn-close ms-2" style={{ fontSize: "10px" }} onClick={() => setNotificationMsg("")}></button>
                    </div>
                  )}

                  <div className="p-3 bg-light rounded-3 text-start mb-4 border">
                    <div className="d-flex justify-content-between mb-2 pb-2 border-bottom">
                      <span className="text-muted small fw-bold">ORDER STATUS</span>
                      <span className="badge bg-success text-white px-3 py-1.5 rounded-pill">
                        Processing
                      </span>
                    </div>

                    <div className="d-flex justify-content-between mb-1 small">
                      <span className="text-muted">Payment Gateway:</span>
                      <strong className="text-dark">{paymentMethod === "COD" ? "Cash on Delivery" : paymentMethod}</strong>
                    </div>

                    <div className="d-flex justify-content-between mb-1 small">
                      <span className="text-muted">Total Paid:</span>
                      <strong className="text-primary fs-6 fw-bold">₹{grandTotal.toLocaleString()}</strong>
                    </div>

                    <div className="pt-2 mt-2 border-top">
                      <small className="text-muted fw-bold d-block mb-2">SEND CONFIRMATION NOTIFICATION:</small>
                      <div className="d-flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleResendNotification("email")}
                          disabled={resendingType === "email"}
                          className="btn btn-sm btn-outline-primary rounded-pill px-3 py-1 fw-semibold"
                        >
                          <i className="fa-solid fa-envelope me-1"></i> Email
                        </button>

                        <button
                          type="button"
                          onClick={() => handleResendNotification("sms")}
                          disabled={resendingType === "sms"}
                          className="btn btn-sm btn-outline-info rounded-pill px-3 py-1 fw-semibold"
                        >
                          <i className="fa-solid fa-comment-sms me-1"></i> SMS
                        </button>

                        <button
                          type="button"
                          onClick={() => handleResendNotification("whatsapp")}
                          disabled={resendingType === "whatsapp"}
                          className="btn btn-sm btn-outline-success rounded-pill px-3 py-1 fw-semibold"
                        >
                          <i className="fa-brands fa-whatsapp me-1"></i> WhatsApp
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex flex-column gap-2">
                    <button
                      onClick={handleClearCartAndComplete}
                      className="btn btn-primary w-100 py-2.5 fw-bold"
                    >
                      <i className="fa-solid fa-receipt me-2"></i> View My Orders
                    </button>

                    <button
                      onClick={() => {
                        setCart([]);
                        localStorage.removeItem("cart");
                        setCheckoutSuccess(false);
                        navigate("/");
                      }}
                      className="btn btn-outline-dark w-100 py-2.5 fw-bold"
                    >
                      <i className="fa-solid fa-bag-shopping me-2"></i> Continue Shopping
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default CartPage;
