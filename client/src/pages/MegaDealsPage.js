import React, { useState, useEffect } from "react";
import Layout from "../components/Layout/Layout";
import axios from "axios";
import { useCart } from "../context/cart";
import { useWishlist } from "../context/wishlist";
import { useNavigate } from "react-router-dom";

const MegaDealsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [sortBy, setSortBy] = useState("discount");
  const [cart, setCart] = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [toastMessage, setToastMessage] = useState("");
  const navigate = useNavigate();

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({ hours: 5, minutes: 42, seconds: 18 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getMegaDealsProducts = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/v1/product/get-product");
      if (data?.success) {
        setProducts(data?.products || []);
      }
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    getMegaDealsProducts();
  }, []);

  const handleAddToCart = (p) => {
    let updatedCart = [...cart];
    const existingIndex = updatedCart.findIndex((item) => item._id === p._id);
    if (existingIndex > -1) {
      updatedCart[existingIndex].cartQuantity = (updatedCart[existingIndex].cartQuantity || 1) + 1;
    } else {
      updatedCart.push({ ...p, cartQuantity: 1 });
    }
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));

    setToastMessage(`"${p.name}" added to cart!`);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // Filter products based on sub-tab
  const filteredProducts = products.filter((p) => {
    const originalMrp = Math.round(p.price * 1.25);
    const discountAmount = originalMrp - p.price;
    const discountPercent = Math.round((discountAmount / originalMrp) * 100);

    if (activeFilter === "over-40") return discountPercent >= 20; // 20%+ off
    if (activeFilter === "under-999") return p.price <= 999;
    if (activeFilter === "top-rated") return (p.rating || 4.5) >= 4.7;
    return true;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    if (sortBy === "rating") return (b.rating || 4.5) - (a.rating || 4.5);
    // default: highest discount/featured
    return b.price - a.price;
  });

  return (
    <Layout title="⚡ Mega Deals & Flash Sales - NovaNest Store">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1200 }}>
          <div className="toast show ec-toast rounded-3 p-3 d-flex align-items-center gap-3 shadow-lg">
            <i className="fa-solid fa-circle-check text-warning fs-4"></i>
            <div className="fw-semibold">{toastMessage}</div>
          </div>
        </div>
      )}

      {/* Hero Flash Deal Banner */}
      <div className="bg-dark text-white py-5 position-relative overflow-hidden mb-4" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #311042 100%)" }}>
        <div className="container-fluid px-lg-5 position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className="badge bg-warning text-dark fw-bold px-3 py-2 text-uppercase tracking-wider rounded-pill mb-3">
                <i className="fa-solid fa-bolt me-1"></i> Today's Lightning Deals
              </span>
              <h1 className="display-5 fw-extrabold mb-3 text-white">
                Mega Deals Festival <span className="text-warning">Up To 70% OFF</span>
              </h1>
              <p className="lead text-light opacity-90 mb-4">
                Grab huge discounts on top electronics, fashion, footwear, and home appliances before stocks run out!
              </p>

              {/* Countdown Box */}
              <div className="d-inline-flex align-items-center bg-white bg-opacity-10 backdrop-blur rounded-3 p-3 border border-light border-opacity-20 gap-3">
                <span className="text-uppercase small fw-bold text-warning opacity-90">Deals Expire In:</span>
                <div className="d-flex align-items-center gap-2 text-center text-white fw-extrabold font-monospace fs-4">
                  <div className="bg-warning text-dark px-2 py-1 rounded">
                    {String(timeLeft.hours).padStart(2, "0")}
                    <span className="d-block text-muted text-uppercase" style={{ fontSize: "0.55rem" }}>HRS</span>
                  </div>
                  :
                  <div className="bg-warning text-dark px-2 py-1 rounded">
                    {String(timeLeft.minutes).padStart(2, "0")}
                    <span className="d-block text-muted text-uppercase" style={{ fontSize: "0.55rem" }}>MIN</span>
                  </div>
                  :
                  <div className="bg-warning text-dark px-2 py-1 rounded">
                    {String(timeLeft.seconds).padStart(2, "0")}
                    <span className="d-block text-muted text-uppercase" style={{ fontSize: "0.55rem" }}>SEC</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-5 text-center">
              <img
                src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=700&auto=format&fit=crop&q=80"
                alt="Mega Deals Sale"
                className="img-fluid rounded-4 shadow-lg border border-white border-opacity-10"
                style={{ maxHeight: "280px", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid px-lg-5 pb-5">
        {/* Deal Quick Filters & Sort Bar */}
        <div className="bg-white rounded-3 p-3 shadow-sm mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
          {/* Sub-tabs */}
          <div className="d-flex flex-wrap align-items-center gap-2">
            <button
              className={`btn btn-sm rounded-pill fw-bold ${activeFilter === "all" ? "btn-primary" : "btn-light"}`}
              onClick={() => setActiveFilter("all")}
            >
              <i className="fa-solid fa-bolt text-warning me-1"></i> All Mega Deals ({products.length})
            </button>
            <button
              className={`btn btn-sm rounded-pill fw-bold ${activeFilter === "over-40" ? "btn-primary" : "btn-light"}`}
              onClick={() => setActiveFilter("over-40")}
            >
              🔥 20%+ Off
            </button>
            <button
              className={`btn btn-sm rounded-pill fw-bold ${activeFilter === "under-999" ? "btn-primary" : "btn-light"}`}
              onClick={() => setActiveFilter("under-999")}
            >
              💰 Under ₹999
            </button>
            <button
              className={`btn btn-sm rounded-pill fw-bold ${activeFilter === "top-rated" ? "btn-primary" : "btn-light"}`}
              onClick={() => setActiveFilter("top-rated")}
            >
              ⭐ Top Rated (4.7+)
            </button>
          </div>

          {/* Sort dropdown */}
          <div className="d-flex align-items-center gap-2">
            <label className="small text-muted fw-bold text-nowrap">Sort Deals:</label>
            <select
              className="form-select form-select-sm border-secondary-subtle"
              style={{ width: "160px" }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="discount">Biggest Discount</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Customer Ratings</option>
            </select>
          </div>
        </div>

        {/* Product Cards Grid */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}></div>
            <p className="mt-3 text-muted fw-semibold">Loading Mega Deals...</p>
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="bg-white rounded-3 shadow-sm text-center py-5 px-3">
            <i className="fa-solid fa-bolt text-secondary fs-1 mb-3"></i>
            <h5 className="fw-bold">No Mega Deals Matching Filter</h5>
            <p className="text-muted">Try selecting a different deal filter category above.</p>
            <button className="btn btn-primary fw-bold px-4 py-2 mt-2" onClick={() => setActiveFilter("all")}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-3">
            {sortedProducts.map((p, idx) => {
              const originalMrp = Math.round(p.price * 1.25);
              const inWishlist = isInWishlist(p._id);
              // Stock progress calculation simulation
              const claimedPercent = 60 + ((idx * 7) % 35);

              return (
                <div className="col" key={p._id}>
                  <div className="ec-product-card h-100 position-relative border border-warning border-opacity-20 shadow-sm rounded-3 bg-white">
                    {/* Discount Tag */}
                    <div className="discount-ribbon" style={{ backgroundColor: "#dc2626" }}>
                      ⚡ 20% OFF
                    </div>

                    {/* Wishlist Floating Button */}
                    <button
                      className={`wishlist-float-btn ${inWishlist ? "active" : ""}`}
                      onClick={() => {
                        toggleWishlist(p);
                        setToastMessage(inWishlist ? `Removed ${p.name} from Wishlist` : `Added ${p.name} to Wishlist!`);
                        setTimeout(() => setToastMessage(""), 3000);
                      }}
                    >
                      <i className={`fa-${inWishlist ? "solid" : "regular"} fa-heart`}></i>
                    </button>

                    {/* Image Container */}
                    <div
                      className="ec-img-container"
                      onClick={() => navigate(`/product/${p.slug}`)}
                      style={{ cursor: "pointer" }}
                    >
                      <img
                        src={p.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80"}
                        alt={p.name}
                        className="ec-product-img"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80";
                        }}
                      />
                    </div>

                    {/* Card Body */}
                    <div className="ec-card-body d-flex flex-column justify-content-between p-3">
                      <div>
                        <div className="ec-product-brand text-primary fw-bold small mb-1">
                          {p.brand || p.category?.name || "Mega Deal"}
                        </div>
                        <div
                          className="ec-product-title fw-bold text-dark mb-2"
                          onClick={() => navigate(`/product/${p.slug}`)}
                          style={{ cursor: "pointer" }}
                        >
                          {p.name}
                        </div>

                        {/* Rating Pill */}
                        <div className="d-flex align-items-center mb-2">
                          <span className="rating-pill bg-success text-white px-2 py-0.5 rounded small me-2">
                            {p.rating || 4.5} <i className="fa-solid fa-star" style={{ fontSize: "0.65rem" }}></i>
                          </span>
                          <span className="text-muted small">(150+ claimed)</span>
                        </div>

                        {/* Claim Progress Bar */}
                        <div className="mb-2">
                          <div className="d-flex justify-content-between small fw-bold mb-1" style={{ fontSize: "0.72rem" }}>
                            <span className="text-danger">🔥 {claimedPercent}% Claimed</span>
                            <span className="text-muted">Limited Stock</span>
                          </div>
                          <div className="progress" style={{ height: "6px" }}>
                            <div
                              className="progress-bar bg-danger progress-bar-striped progress-bar-animated"
                              role="progressbar"
                              style={{ width: `${claimedPercent}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Pricing Row */}
                        <div className="ec-price-row mb-2">
                          <span className="ec-current-price fs-5 fw-extrabold text-danger">₹{p.price?.toLocaleString()}</span>
                          <span className="ec-mrp-price text-decoration-line-through text-muted small ms-2">₹{originalMrp.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="ec-card-actions d-flex gap-2 mt-2">
                        <button onClick={() => handleAddToCart(p)} className="btn btn-warning btn-sm fw-bold flex-grow-1">
                          <i className="fa-solid fa-cart-shopping me-1"></i> Add
                        </button>
                        <button
                          onClick={() => navigate(`/checkout/direct/${p._id}`)}
                          className="btn btn-outline-danger btn-sm fw-bold"
                        >
                          Buy Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MegaDealsPage;
