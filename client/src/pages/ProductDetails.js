import React, { useState, useEffect } from "react";
import Layout from "./../components/Layout/Layout";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { useCart } from "../context/cart";
import { useWishlist } from "../context/wishlist";
import { useAuth } from "../context/auth";

const ProductDetails = () => {
  const params = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState({});
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [auth] = useAuth();
  const [toastMessage, setToastMessage] = useState("");
  const [pincode, setPincode] = useState("");
  const [pincodeStatus, setPincodeStatus] = useState("");

  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewImages, setReviewImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const handleImageFileUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReviewImages((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddImageUrl = () => {
    if (imageUrlInput.trim()) {
      setReviewImages((prev) => [...prev, imageUrlInput.trim()]);
      setImageUrlInput("");
    }
  };

  const handleRemoveImage = (index) => {
    setReviewImages((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    if (params?.slug) getProduct();
    // eslint-disable-next-line
  }, [params?.slug]);

  const getProduct = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/v1/product/get-product/${params.slug}`);
      setLoading(false);
      if (data?.success) {
        setProduct(data?.product);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  const handleAddToCart = () => {
    let updatedCart = [...cart];
    const existingIndex = updatedCart.findIndex((item) => item._id === product._id);
    if (existingIndex > -1) {
      updatedCart[existingIndex].cartQuantity = (updatedCart[existingIndex].cartQuantity || 1) + quantity;
    } else {
      updatedCart.push({ ...product, cartQuantity: quantity });
    }
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));

    setToastMessage(`Added ${quantity} x "${product.name}" to your cart!`);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    if (pincode.length === 6 && /^\d+$/.test(pincode)) {
      const estStandard = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      const estExpress = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      setPincodeStatus(`✅ Estimated Delivery to ${pincode}: Standard by ${estStandard} | Express by ${estExpress}`);
    } else {
      setPincodeStatus("❌ Please enter a valid 6-digit Pincode.");
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!auth?.token) {
      navigate("/login");
      return;
    }
    try {
      setReviewSubmitting(true);
      const { data } = await axios.post(
        `/api/v1/product/review/${product._id}`,
        { rating, comment, images: reviewImages },
        { headers: { Authorization: auth?.token } }
      );
      setReviewSubmitting(false);
      if (data?.success) {
        setComment("");
        setReviewImages([]);
        setToastMessage("Thank you! Your review has been published.");
        setTimeout(() => setToastMessage(""), 3000);
        getProduct();
      }
    } catch (error) {
      setReviewSubmitting(false);
      console.log(error);
    }
  };

  const originalMrp = product.price ? Math.round(product.price * 1.25) : 0;
  const inWishlist = isInWishlist(product._id);

  return (
    <Layout title={`${product.name || "Product"} - NovaNest`}>
      {toastMessage && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1200 }}>
          <div className="toast show ec-toast rounded-3 p-3 d-flex align-items-center gap-3">
            <i className="fa-solid fa-circle-check text-warning fs-4"></i>
            <div className="fw-semibold">{toastMessage}</div>
          </div>
        </div>
      )}

      <div className="container py-4">
        <button onClick={() => navigate(-1)} className="btn btn-link text-decoration-none text-muted mb-3 ps-0 fw-semibold">
          <i className="fa-solid fa-arrow-left me-1"></i> Back to Store
        </button>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
              <span className="visually-hidden">Loading product...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-3 p-4 shadow-sm mb-4">
              <div className="row g-4">
                {/* Product Image Viewer */}
                <div className="col-lg-5 text-center position-relative border-end-lg">
                  <div className="p-3 bg-light rounded-3 d-flex align-items-center justify-content-center" style={{ minHeight: "360px" }}>
                    <img
                      src={product.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"}
                      alt={product.name}
                      className="img-fluid rounded-2"
                      style={{ maxHeight: "350px", objectFit: "contain" }}
                    />
                  </div>
                  <button
                    onClick={() => {
                      toggleWishlist(product);
                      setToastMessage(inWishlist ? `Removed from Wishlist` : `Saved to Wishlist ❤️`);
                      setTimeout(() => setToastMessage(""), 3000);
                    }}
                    className={`wishlist-float-btn ${inWishlist ? "active" : ""}`}
                    style={{ width: "42px", height: "42px", fontSize: "1.2rem", top: "20px", right: "20px" }}
                  >
                    <i className={`fa-${inWishlist ? "solid" : "regular"} fa-heart`}></i>
                  </button>
                </div>

                {/* Product Meta & Pricing */}
                <div className="col-lg-7">
                  <div className="ps-lg-3">
                    <span className="badge bg-secondary-subtle text-dark fw-bold px-3 py-1.5 rounded-pill mb-2">
                      {product.category?.name || "Product Category"}
                    </span>

                    <h2 className="fw-bold text-dark mb-2" style={{ fontFamily: "var(--font-heading)" }}>{product.name}</h2>
                    <div className="text-muted small fw-bold mb-3">Brand: {product.brand || "NovaNest Authentic"}</div>

                    {/* Rating Pill */}
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <span className="rating-pill">
                        {product.rating || 4.5} <i className="fa-solid fa-star" style={{ fontSize: "0.65rem" }}></i>
                      </span>
                      <span className="text-muted small fw-semibold">
                        ({product.numReviews || product.reviews?.length || 124} Verified Ratings)
                      </span>
                    </div>

                    {/* Price Tag */}
                    <div className="d-flex align-items-baseline gap-3 mb-3 p-3 bg-light rounded-3">
                      <span className="fs-2 fw-bold text-dark" style={{ fontFamily: "var(--font-heading)" }}>
                        ₹{product.price?.toLocaleString()}
                      </span>
                      <span className="text-muted text-decoration-line-through fs-5">₹{originalMrp?.toLocaleString()}</span>
                      <span className="badge bg-success fs-6">Save 20% OFF</span>
                    </div>

                    {/* Bank Offers Box */}
                    <div className="p-3 border border-warning-subtle bg-warning-subtle rounded-3 mb-4">
                      <div className="fw-bold text-dark small mb-1">
                        <i className="fa-solid fa-tags text-warning me-1"></i> Available Offers
                      </div>
                      <div className="small text-secondary">
                        • <strong>Bank Offer:</strong> 10% Instant Discount on HDFC / ICICI Bank Cards<br />
                        • <strong>Partner Offer:</strong> Get ₹200 Cashback with NovaNest Wallet
                      </div>
                    </div>

                    <p className="text-secondary mb-4 leading-relaxed">
                      {product.description}
                    </p>

                    {/* Delivery Pincode Checker */}
                    <div className="mb-4">
                      <label className="form-label small fw-bold text-dark">Check Delivery &amp; Services</label>
                      <form onSubmit={handlePincodeCheck} className="input-group" style={{ maxWidth: "320px" }}>
                        <input
                          type="text"
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          maxLength={6}
                          className="form-control form-control-sm"
                          placeholder="Enter 6-digit Pincode"
                        />
                        <button type="submit" className="btn btn-dark btn-sm fw-bold">Check</button>
                      </form>
                      {pincodeStatus && <div className="small mt-1 fw-bold text-success mb-2">{pincodeStatus}</div>}
                    </div>

                    {/* Estimated Delivery Date Card */}
                    <div className="p-3 bg-light rounded-3 border mb-4">
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <i className="fa-solid fa-truck-fast text-success fs-5"></i>
                        <span className="fw-bold text-dark small">Estimated Delivery to Your Location</span>
                      </div>
                      <div className="small text-secondary">
                        • <strong>Standard Delivery:</strong> {new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}<br />
                        • <strong>Express Priority:</strong> {new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                      </div>
                    </div>

                    {/* Quantity Selector */}
                    <div className="d-flex align-items-center gap-3 mb-4">
                      <span className="fw-bold small text-dark">Quantity:</span>
                      <div className="d-inline-flex align-items-center border rounded-2 bg-white">
                        <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="btn btn-light btn-sm rounded-0 px-3">-</button>
                        <span className="px-3 fw-bold">{quantity}</span>
                        <button onClick={() => setQuantity(quantity + 1)} className="btn btn-light btn-sm rounded-0 px-3">+</button>
                      </div>
                    </div>

                    {/* CTAs */}
                    <div className="d-flex gap-3">
                      <button
                        onClick={handleAddToCart}
                        className="btn btn-warning btn-lg fw-bold flex-fill py-3"
                        style={{ borderRadius: "6px" }}
                      >
                        <i className="fa-solid fa-cart-shopping me-2"></i> Add to Cart
                      </button>
                      <button
                        onClick={() => navigate(`/checkout/direct/${product._id}?qty=${quantity}`)}
                        className="btn btn-danger btn-lg fw-bold flex-fill py-3"
                        style={{ borderRadius: "6px", backgroundColor: "#fb641b", borderColor: "#fb641b" }}
                      >
                        <i className="fa-solid fa-bolt me-2"></i> Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Reviews */}
            <div className="bg-white rounded-3 p-4 shadow-sm">
              <h4 className="fw-bold mb-4">Customer Reviews &amp; Ratings ⭐</h4>

              <div className="row g-4">
                {/* Submit Review Form */}
                <div className="col-lg-5">
                  <div className="p-3 bg-light rounded-3 border">
                    <h6 className="fw-bold mb-3">Write a Customer Review</h6>
                    {auth?.token ? (
                      <form onSubmit={handleReviewSubmit}>
                        <div className="mb-3">
                          <label className="form-label text-muted small fw-bold">RATING</label>
                          <select
                            value={rating}
                            onChange={(e) => setRating(Number(e.target.value))}
                            className="form-select form-select-sm"
                          >
                            <option value={5}>5 Stars - Excellent</option>
                            <option value={4}>4 Stars - Very Good</option>
                            <option value={3}>3 Stars - Average</option>
                            <option value={2}>2 Stars - Poor</option>
                            <option value={1}>1 Star - Terrible</option>
                          </select>
                        </div>
                        <div className="mb-3">
                          <label className="form-label text-muted small fw-bold">REVIEW COMMENT</label>
                          <textarea
                            rows={3}
                            required
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Describe your experience with this item..."
                            className="form-control form-control-sm mb-2"
                          />
                        </div>

                        {/* Attach Review Photos */}
                        <div className="mb-3">
                          <label className="form-label text-muted small fw-bold">ATTACH PRODUCT PHOTOS (OPTIONAL)</label>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageFileUpload}
                            className="form-control form-control-sm mb-2"
                          />
                          <div className="input-group input-group-sm mb-2">
                            <input
                              type="url"
                              value={imageUrlInput}
                              onChange={(e) => setImageUrlInput(e.target.value)}
                              placeholder="Or paste image URL"
                              className="form-control"
                            />
                            <button type="button" onClick={handleAddImageUrl} className="btn btn-outline-secondary">
                              Add
                            </button>
                          </div>
                          {reviewImages.length > 0 && (
                            <div className="d-flex flex-wrap gap-2 p-2 bg-white rounded border">
                              {reviewImages.map((imgSrc, idx) => (
                                <div key={idx} className="position-relative">
                                  <img
                                    src={imgSrc}
                                    alt="Review preview"
                                    className="rounded border"
                                    style={{ width: "50px", height: "50px", objectFit: "cover" }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveImage(idx)}
                                    className="btn btn-danger btn-sm rounded-circle position-absolute top-0 end-0 translate-middle-y p-0 d-flex align-items-center justify-content-center"
                                    style={{ width: "16px", height: "16px", fontSize: "0.55rem" }}
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={reviewSubmitting}
                          className="btn btn-primary btn-sm w-100 fw-bold py-2"
                        >
                          {reviewSubmitting ? "Submitting..." : "Submit Review"}
                        </button>
                      </form>
                    ) : (
                      <div className="text-center py-3">
                        <p className="text-muted small">Please log in to submit a customer review.</p>
                        <button onClick={() => navigate("/login")} className="btn btn-dark btn-sm px-4 fw-bold">
                          Log In Now
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Reviews List */}
                <div className="col-lg-7">
                  {product.reviews && product.reviews.length > 0 ? (
                    <div className="d-flex flex-column gap-3">
                      {product.reviews.map((rev, index) => (
                        <div key={index} className="p-3 border rounded-3 bg-white shadow-sm">
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <div className="d-flex align-items-center gap-2">
                              <i className="fa-solid fa-circle-user fs-4 text-primary"></i>
                              <span className="fw-bold small">{rev.name}</span>
                            </div>
                            <div className="rating-pill">
                              {rev.rating} <i className="fa-solid fa-star" style={{ fontSize: "0.6rem" }}></i>
                            </div>
                          </div>
                          <p className="mb-2 text-secondary small">{rev.comment}</p>

                          {/* Customer Uploaded Review Photos */}
                          {rev.images && rev.images.length > 0 && (
                            <div className="d-flex flex-wrap gap-2 mb-2">
                              {rev.images.map((imgSrc, imgIdx) => (
                                <a key={imgIdx} href={imgSrc} target="_blank" rel="noopener noreferrer">
                                  <img
                                    src={imgSrc}
                                    alt="Customer feedback attachment"
                                    className="rounded-2 border hover-shadow"
                                    style={{ width: "64px", height: "64px", objectFit: "cover" }}
                                  />
                                </a>
                              ))}
                            </div>
                          )}

                          <small className="text-muted d-block" style={{ fontSize: "0.72rem" }}>
                            Verified Purchase • {new Date(rev.createdAt || Date.now()).toLocaleDateString()}
                          </small>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-muted">
                      <i className="fa-regular fa-comments fs-2 mb-2"></i>
                      <p className="mb-0 small">No reviews yet for this product. Be the first to share your feedback!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default ProductDetails;
