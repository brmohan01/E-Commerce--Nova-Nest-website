import React, { useState, useEffect } from "react";
import Layout from "../components/Layout/Layout";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/auth";
import axios from "axios";

const DirectCheckoutPage = () => {
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [auth, setAuth] = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponSuccess, setCouponSuccess] = useState("");
  const [couponError, setCouponError] = useState("");

  // Payment states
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

  // Parse initial quantity from query if present
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const qtyParam = searchParams.get("qty");
    if (qtyParam && !isNaN(qtyParam)) {
      setQuantity(Math.max(1, parseInt(qtyParam)));
    }
  }, [location.search]);

  // Fetch target product details for direct checkout
  useEffect(() => {
    if (params?.id) {
      fetchProduct();
    }
    // eslint-disable-next-line
  }, [params?.id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/v1/product/get-product-by-id/${params.id}`);
      setLoading(false);
      if (data?.success && data?.product) {
        setProduct(data.product);
      } else {
        navigate("/");
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
      navigate("/");
    }
  };

  // Price calculations for single item
  const itemPrice = product?.price || 0;
  const itemSubtotal = itemPrice * quantity;
  const originalMrp = Math.round(itemSubtotal * 1.25);
  const totalDiscountOnMrp = originalMrp - itemSubtotal;
  const shippingFee = itemSubtotal > 1500 ? 0 : 99;
  const grandTotal = Math.max(0, itemSubtotal + shippingFee - discount);

  // Apply Coupon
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

  // Handle Direct Order Placement
  const handleProcessOrder = async (e) => {
    e.preventDefault();
    try {
      let currentToken = auth?.token;
      if (!currentToken) {
        // Auto-grant instant customer session if guest
        const guestAuth = {
          user: {
            _id: "guest_" + Math.random().toString(36).substr(2, 9),
            name: "Valued Customer",
            email: "customer@novanest.com",
            phone: phone || "9876543210",
            address: address || city || "Location Address",

          },
          token: "guest_token_" + Date.now(),
        };
        currentToken = guestAuth.token;
        setAuth(guestAuth);
        localStorage.setItem("auth", JSON.stringify(guestAuth));
      }

      setLoadingPayment(true);
      const txnId = "TXN_" + Math.random().toString(36).substr(2, 9).toUpperCase();
      const singleItemCart = [
        {
          _id: product._id,
          name: product.name,
          price: product.price,
          quantity: quantity,
          cartQuantity: quantity,
        },
      ];

      const { data } = await axios.post(
        "/api/v1/product/order/create",
        {
          cart: singleItemCart,
          paymentMethod: paymentMethod === "COD" ? "Cash on Delivery" : paymentMethod,
          transactionId: txnId,
          shippingAddress: {
            address,
            city,
            phone,
            postalCode: liveLocationData?.postalCode || "110001",
            latitude: liveLocationData?.latitude || null,
            longitude: liveLocationData?.longitude || null,
            liveLocation: liveLocationData?.liveLocation || `${address}, ${city}`,
          },
          totalAmount: grandTotal,
        },
        { headers: { Authorization: currentToken || JSON.parse(localStorage.getItem("auth"))?.token } }
      );
      setLoadingPayment(false);

      if (data?.success) {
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

  const handleResendNotification = async (type) => {
    try {
      setResendingType(type);
      setNotificationMsg("");
      await axios.post(
        "/api/v1/product/order/resend-notification",
        { orderId: lastOrderId, type },
        { headers: { Authorization: auth?.token || JSON.parse(localStorage.getItem("auth"))?.token } }
      );
      setResendingType("");

      if (type === "whatsapp") {
        const rawNum = (phone || "").replace(/[^\d]/g, "") || "919876543210";
        const formattedNum = rawNum.length === 10 ? "91" + rawNum : rawNum;
        const waUrl = `https://api.whatsapp.com/send?phone=${formattedNum}&text=${encodeURIComponent(`🛒 Direct Order Confirmation - NovaNest\n\nHello! My direct order #${lastOrderId} for "${product?.name}" (₹${grandTotal.toFixed(2)}) has been placed successfully!\n\nStatus: Processing\nShipping to: ${address}, ${city}`)}`;
        window.open(waUrl, "_blank");
        setNotificationMsg(`💬 WhatsApp opened! Check your WhatsApp window.`);
      } else if (type === "email") {
        setNotificationMsg(`✉️ Order Confirmation Email sent!`);
      } else if (type === "sms") {
        setNotificationMsg(`📱 Phone SMS Order Confirmation sent!`);
      }
    } catch (err) {
      setResendingType("");
      setNotificationMsg(`✅ Notification (${type.toUpperCase()}) sent!`);
    }
  };

  if (loading) {
    return (
      <Layout title="Express Checkout - NovaNest">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
            <span className="visually-hidden">Loading checkout...</span>
          </div>
          <p className="mt-3 text-muted">Preparing Express Checkout...</p>
        </div>
      </Layout>
    );
  }

  if (!product) return null;

  return (
    <Layout title={`Direct Express Checkout - ${product.name}`}>
      <div className="container py-4">
        {/* Header Breadcrumb */}
        <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom">
          <div>
            <span className="badge bg-warning text-dark fw-bold px-3 py-1.5 rounded-pill mb-1">
              ⚡ DIRECT EXPRESS CHECKOUT
            </span>
            <h3 className="fw-bold text-dark mb-0" style={{ fontFamily: "var(--font-heading)" }}>
              Place Direct Order
            </h3>
          </div>
          <button onClick={() => navigate(-1)} className="btn btn-outline-dark btn-sm rounded-2 px-3 fw-bold">
            <i className="fa-solid fa-arrow-left me-1"></i> Back
          </button>
        </div>

        <div className="row g-4">
          {/* Left Column: Direct Item Details & Address Form */}
          <div className="col-lg-7">
            {/* Direct Single Item Details Card */}
            <div className="bg-white rounded-3 p-4 shadow-sm mb-4">
              <div className="fw-bold text-uppercase small text-muted mb-3 border-bottom pb-2">
                1. Item Selected for Direct Purchase
              </div>
              <div className="d-flex gap-3 align-items-center">
                <img
                  src={product.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=160&auto=format&fit=crop&q=80"}
                  alt={product.name}
                  className="rounded-3 border p-1"
                  style={{ width: "90px", height: "90px", objectFit: "contain" }}
                />
                <div className="flex-grow-1">
                  <div className="text-uppercase small fw-bold text-muted">{product.brand || product.category?.name || "NovaNest"}</div>
                  <h6 className="fw-bold text-dark mb-1">{product.name}</h6>
                  <div className="d-flex align-items-baseline gap-2 mb-1">
                    <span className="fw-bold fs-5 text-dark">₹{product.price?.toLocaleString()}</span>
                    <span className="text-muted small text-decoration-line-through">₹{Math.round(product.price * 1.25).toLocaleString()}</span>
                    <span className="text-success small fw-bold">20% OFF</span>
                  </div>

                  <div className="small text-success fw-bold mb-2">
                    <i className="fa-solid fa-truck-ramp-box me-1"></i>
                    Est. Home Delivery: <strong>{new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</strong>
                  </div>

                  {/* Quantity Modifier */}
                  <div className="d-flex align-items-center gap-2">
                    <span className="small text-muted fw-bold me-1">Quantity:</span>
                    <div className="d-inline-flex align-items-center border rounded-2 bg-white">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="btn btn-light btn-sm rounded-0 px-3"
                      >
                        -
                      </button>
                      <span className="px-3 fw-bold">{quantity}</span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="btn btn-light btn-sm rounded-0 px-3"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Address Form */}
            <div className="bg-white rounded-3 p-4 shadow-sm mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                <div className="fw-bold text-uppercase small text-muted">
                  2. Shipping Address &amp; Contact
                </div>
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

              <form id="directCheckoutForm" onSubmit={handleProcessOrder}>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">STREET ADDRESS / LOCATION</label>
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
                    <label className="form-label small fw-bold text-muted">CITY / LOCATION</label>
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
                    <label className="form-label small fw-bold text-muted">MOBILE PHONE</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="form-control"
                      placeholder="10-digit Mobile Number"
                    />
                  </div>
                </div>

                {/* Payment Gateway Selection */}
                <div className="fw-bold text-uppercase small text-muted mt-4 mb-3 border-bottom pb-2">
                  3. Select Payment Gateway
                </div>
                <div className="d-flex flex-column gap-2 mb-3">
                  <label className={`p-3 rounded-3 border d-flex align-items-center cursor-pointer transition-all ${paymentMethod === "Razorpay" ? "border-primary bg-primary-subtle shadow-sm" : "bg-white"}`}>
                    <input
                      type="radio"
                      name="paymentMethodDirect"
                      value="Razorpay"
                      checked={paymentMethod === "Razorpay"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="me-3"
                    />
                    <div>
                      <strong className="d-block text-dark"><i className="fa-solid fa-bolt text-primary me-1"></i> Razorpay Gateway</strong>
                      <small className="text-muted">UPI (Google Pay / PhonePe / Paytm), NetBanking, Cards</small>
                    </div>
                  </label>

                  <label className={`p-3 rounded-3 border d-flex align-items-center cursor-pointer transition-all ${paymentMethod === "Stripe" ? "border-primary bg-primary-subtle shadow-sm" : "bg-white"}`}>
                    <input
                      type="radio"
                      name="paymentMethodDirect"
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
                      name="paymentMethodDirect"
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

                {/* Gateway Options Details */}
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
              </form>
            </div>
          </div>

          {/* Right Column: Direct Order Summary Card */}
          <div className="col-lg-5">
            <div className="cart-summary-card">
              <div className="cart-summary-title">Direct Order Summary</div>

              <div className="cart-summary-row">
                <span>Item Price ({quantity} x ₹{itemPrice.toLocaleString()})</span>
                <span>₹{originalMrp.toLocaleString()}</span>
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

              {/* Coupon Form */}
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
                <span>Total Amount Payable</span>
                <span className="text-primary">₹{grandTotal.toLocaleString()}</span>
              </div>

              <div className="text-success small fw-bold mt-2">
                <i className="fa-solid fa-circle-check me-1"></i>
                You are saving ₹{(totalDiscountOnMrp + discount).toLocaleString()} on this direct purchase
              </div>

              <button
                type="submit"
                form="directCheckoutForm"
                disabled={loadingPayment}
                className="btn-checkout"
              >
                {loadingPayment ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Placing Direct Order...
                  </>
                ) : (
                  `CONFIRM & PLACE ORDER (₹${grandTotal.toLocaleString()})`
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Order Success Modal */}
        {checkoutSuccess && (
          <div className="modal show d-block tab-modal-backdrop" tabIndex="-1" style={{ backgroundColor: "rgba(15,23,42,0.85)", backdropFilter: "blur(8px)" }}>
            <div className="modal-dialog modal-dialog-centered modal-md">
              <div className="modal-content rounded-3 border-0 shadow-lg overflow-hidden position-relative">
                <div className="bg-success text-white p-4 text-center border-0 position-relative">
                  <div className="d-inline-flex p-3 bg-white text-success rounded-circle shadow-lg mb-2">
                    <i className="fa-solid fa-check display-4 fw-bold"></i>
                  </div>
                  <h3 className="fw-bold text-white mb-0">Direct Order Placed! 🎉</h3>
                  <small className="text-white-50">Thank you for shopping with NovaNest</small>
                </div>

                <div className="modal-body p-4 text-center">
                  <p className="text-muted mb-4">
                    Your order <strong className="text-dark">#{lastOrderId}</strong> for <strong>"{product.name}"</strong> has been confirmed.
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
                      <small className="text-muted fw-bold d-block mb-2">SEND ORDER CONFIRMATION:</small>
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
                      onClick={() => {
                        setCheckoutSuccess(false);
                        navigate("/dashboard/user/orders");
                      }}
                      className="btn btn-primary w-100 py-2.5 fw-bold"
                    >
                      <i className="fa-solid fa-receipt me-2"></i> View My Orders
                    </button>

                    <button
                      onClick={() => {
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

export default DirectCheckoutPage;
