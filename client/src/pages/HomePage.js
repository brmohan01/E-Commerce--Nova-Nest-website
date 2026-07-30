import React, { useState, useEffect } from "react";
import Layout from "./../components/Layout/Layout";
import axios from "axios";
import { useCart } from "../context/cart";
import { useWishlist } from "../context/wishlist";
import { useNavigate, useLocation } from "react-router-dom";

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [checked, setChecked] = useState([]);
  const [radio, setRadio] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [toastMessage, setToastMessage] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // Price filter ranges
  const priceRanges = [
    { id: 1, name: "Under ₹500", array: [0, 500] },
    { id: 2, name: "₹500 to ₹1,000", array: [500, 1000] },
    { id: 3, name: "₹1,000 to ₹3,000", array: [1000, 3000] },
    { id: 4, name: "Over ₹3,000", array: [3000, 100000] },
  ];

  // get query from URL if present
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const searchKw = searchParams.get("search");
    if (searchKw) {
      setKeyword(searchKw);
    }
  }, [location.search]);

  // get all categories
  const getAllCategory = async () => {
    try {
      const { data } = await axios.get("/api/v1/category/get-category");
      if (data?.success) {
        setCategories(data?.category);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // get products
  const getAllProducts = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/v1/product/get-product");
      setLoading(false);
      if (data?.success) {
        setProducts(data?.products);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  useEffect(() => {
    getAllCategory();
    getAllProducts();
  }, []);

  // Filter handlers
  const handleFilterCategory = (value, id) => {
    let all = [...checked];
    if (value) {
      all.push(id);
    } else {
      all = all.filter((c) => c !== id);
    }
    setChecked(all);
  };

  // Filter api call when checked or radio changes
  const filterProduct = async () => {
    try {
      setLoading(true);
      const { data } = await axios.post("/api/v1/product/product-filters", {
        checked,
        radio,
        keyword,
      });
      setLoading(false);
      setProducts(data?.products || []);
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  useEffect(() => {
    if (checked.length || radio.length || keyword) {
      filterProduct();
    } else {
      getAllProducts();
    }
    // eslint-disable-next-line
  }, [checked, radio, keyword]);

  // Add to cart handler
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

    // Toast alert
    setToastMessage(`"${p.name}" added to cart!`);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // Sort helper
  const getSortedProducts = () => {
    let list = [...products];
    if (sortBy === "price-low") {
      return list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      return list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      return list.sort((a, b) => (b.rating || 4.5) - (a.rating || 4.5));
    }
    return list;
  };

  const displayedProducts = getSortedProducts();

  return (
    <Layout title="NovaNest - India's Premier Shopping Destination">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1200 }}>
          <div className="toast show ec-toast rounded-3 p-3 d-flex align-items-center gap-3">
            <i className="fa-solid fa-circle-check text-warning fs-4"></i>
            <div className="fw-semibold">{toastMessage}</div>
          </div>
        </div>
      )}

      {/* Quick Category Circles Bar (Flipkart Style) */}
      <div className="category-circles-bar">
        <div className="container-fluid px-lg-5">
          <div className="row flex-nowrap overflow-auto text-center g-3" style={{ scrollbarWidth: "none" }}>
            <div className="col-auto">
              <div
                className={`category-circle-item ${checked.length === 0 ? "active" : ""}`}
                onClick={() => setChecked([])}
              >
                <div className="category-circle-icon">
                  <i className="fa-solid fa-grid-2"></i>
                </div>
                <div className="category-circle-label">All Items</div>
              </div>
            </div>

            {categories?.slice(0, 7).map((cat) => (
              <div className="col-auto" key={cat._id}>
                <div
                  className={`category-circle-item ${checked.includes(cat._id) ? "active" : ""}`}
                  onClick={() => handleFilterCategory(!checked.includes(cat._id), cat._id)}
                >
                  <div className="category-circle-icon">
                    <i className={
                      cat.name.toLowerCase().includes("electric") || cat.name.toLowerCase().includes("gadget")
                        ? "fa-solid fa-laptop"
                        : cat.name.toLowerCase().includes("fashion") || cat.name.toLowerCase().includes("cloth")
                        ? "fa-solid fa-shirt"
                        : cat.name.toLowerCase().includes("shoe") || cat.name.toLowerCase().includes("footwear")
                        ? "fa-solid fa-shoe-prints"
                        : cat.name.toLowerCase().includes("watch")
                        ? "fa-solid fa-clock"
                        : "fa-solid fa-bag-shopping"
                    }></i>
                  </div>
                  <div className="category-circle-label">{cat.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container-fluid px-lg-5">
        {/* Hero Promo Banner (Amazon / Flipkart Style Carousel) */}
        <div className="hero-banner-carousel">
          <div className="row align-items-center hero-slide">
            <div className="col-lg-7 hero-slide-content">
              <span className="hero-slide-badge">
                <i className="fa-solid fa-bolt me-1"></i> Big Savings Festival 2026
              </span>
              <h1 className="hero-slide-title">
                Up to 60% OFF on Top Tech &amp; Lifestyle Brands
              </h1>
              <p className="hero-slide-desc">
                Shop authentic products with instant discounts, bank cashbacks, and 2-day express delivery nationwide.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <a href="#product-grid" className="btn btn-warning btn-lg fw-bold px-4 py-2" style={{ borderRadius: "6px" }}>
                  Shop Deals Now <i className="fa-solid fa-arrow-right ms-1"></i>
                </a>
                <button
                  onClick={() => {
                    setChecked([]);
                    setRadio([]);
                    setKeyword("");
                    navigate("/");
                  }}
                  className="btn btn-outline-light btn-lg fw-bold px-4 py-2"
                  style={{ borderRadius: "6px" }}
                >
                  Clear Filters
                </button>
              </div>
            </div>
            <div className="col-lg-5 d-none d-lg-block text-center">
              <img
                src="https://images.unsplash.com/photo-1498049860654-af1a5c566876?w=700&auto=format&fit=crop&q=80"
                alt="Banner Deals"
                className="img-fluid rounded-3 shadow"
                style={{ maxHeight: "260px", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>

        {/* Trust & Value Proposition Strip */}
        <div className="trust-strip">
          <div className="row g-3">
            <div className="col-6 col-md-3">
              <div className="trust-item">
                <div className="trust-icon">
                  <i className="fa-solid fa-truck-fast"></i>
                </div>
                <div>
                  <div className="trust-title">Free Shipping</div>
                  <div className="trust-subtitle">On orders over ₹1,500</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="trust-item">
                <div className="trust-icon">
                  <i className="fa-solid fa-shield-halved"></i>
                </div>
                <div>
                  <div className="trust-title">100% Authentic</div>
                  <div className="trust-subtitle">Verified brand items</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="trust-item">
                <div className="trust-icon">
                  <i className="fa-solid fa-credit-card"></i>
                </div>
                <div>
                  <div className="trust-title">Secure Payments</div>
                  <div className="trust-subtitle">UPI, Cards &amp; COD</div>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="trust-item">
                <div className="trust-icon">
                  <i className="fa-solid fa-rotate-left"></i>
                </div>
                <div>
                  <div className="trust-title">Easy Returns</div>
                  <div className="trust-subtitle">14-day return policy</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Product Feed & Filters Section */}
        <div className="row g-4" id="product-grid">
          {/* Left Sidebar Filters */}
          <div className="col-lg-3 col-xl-2.5">
            <div className="filter-sidebar sticky-top" style={{ top: "80px" }}>
              <div className="filter-header">
                <h6 className="fw-bold mb-0">
                  <i className="fa-solid fa-filter me-2 text-primary"></i> Filters
                </h6>
                {(checked.length > 0 || radio.length > 0 || keyword) && (
                  <button
                    onClick={() => {
                      setChecked([]);
                      setRadio([]);
                      setKeyword("");
                      navigate("/");
                    }}
                    className="btn btn-sm btn-link text-danger p-0 text-decoration-none fw-bold"
                    style={{ fontSize: "0.8rem" }}
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Active Search Tag */}
              {keyword && (
                <div className="mb-3">
                  <div className="filter-section-title">Search Keyword</div>
                  <span className="badge bg-primary text-white p-2 d-inline-flex align-items-center gap-2">
                    "{keyword}"
                    <i className="fa-solid fa-xmark cursor-pointer" onClick={() => { setKeyword(""); navigate("/"); }}></i>
                  </span>
                </div>
              )}

              {/* Category Filter Checkboxes */}
              <div className="mb-4">
                <div className="filter-section-title">Categories</div>
                {categories?.map((c) => (
                  <label key={c._id} className="filter-checkbox-item">
                    <input
                      type="checkbox"
                      checked={checked.includes(c._id)}
                      onChange={(e) => handleFilterCategory(e.target.checked, c._id)}
                    />
                    <span>{c.name}</span>
                  </label>
                ))}
              </div>

              {/* Price Filter Radio Options */}
              <div className="mb-4">
                <div className="filter-section-title">Price Range</div>
                {priceRanges?.map((p) => (
                  <label key={p.id} className="filter-checkbox-item">
                    <input
                      type="radio"
                      name="priceRadioFilter"
                      checked={radio[0] === p.array[0] && radio[1] === p.array[1]}
                      onChange={() => setRadio(p.array)}
                    />
                    <span>{p.name}</span>
                  </label>
                ))}
              </div>

              {/* Rating Filter */}
              <div>
                <div className="filter-section-title">Customer Ratings</div>
                <div className="filter-checkbox-item">
                  <input type="checkbox" defaultChecked />
                  <span>4★ &amp; above</span>
                </div>
                <div className="filter-checkbox-item">
                  <input type="checkbox" />
                  <span>3★ &amp; above</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Product Grid & Sorting Toolbar */}
          <div className="col-lg-9 col-xl-9.5">
            {/* Toolbar */}
            <div className="bg-white rounded-3 p-3 shadow-sm mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="fw-semibold">
                Showing <span className="text-primary fw-bold">{displayedProducts?.length}</span> Products
              </div>
              <div className="d-flex align-items-center gap-2">
                <label className="small text-muted fw-bold text-nowrap">Sort By:</label>
                <select
                  className="form-select form-select-sm border-secondary-subtle"
                  style={{ width: "170px" }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Featured Deals</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Customer Ratings</option>
                </select>
              </div>
            </div>

            {/* Product Cards */}
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
                  <span className="visually-hidden">Loading products...</span>
                </div>
                <p className="mt-3 text-muted fw-semibold">Fetching latest catalog...</p>
              </div>
            ) : displayedProducts?.length === 0 ? (
              <div className="bg-white rounded-3 shadow-sm text-center py-5 px-3">
                <i className="fa-solid fa-box-open text-secondary fs-1 mb-3"></i>
                <h5 className="fw-bold">No Products Found</h5>
                <p className="text-muted">No items matched your selected filters or search keyword.</p>
                <button
                  onClick={() => {
                    setChecked([]);
                    setRadio([]);
                    setKeyword("");
                    navigate("/");
                  }}
                  className="btn btn-primary fw-bold px-4 py-2 mt-2"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-3">
                {displayedProducts?.map((p) => {
                  const originalMrp = Math.round(p.price * 1.25);
                  const inWishlist = isInWishlist(p._id);

                  return (
                    <div className="col" key={p._id}>
                      <div className="ec-product-card">
                        {/* Discount Tag */}
                        <div className="discount-ribbon">20% OFF</div>

                        {/* Floating Wishlist Button */}
                        <button
                          className={`wishlist-float-btn ${inWishlist ? "active" : ""}`}
                          title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                          onClick={() => {
                            toggleWishlist(p);
                            setToastMessage(inWishlist ? `Removed ${p.name} from Wishlist` : `Added ${p.name} to Wishlist!`);
                            setTimeout(() => setToastMessage(""), 3000);
                          }}
                        >
                          <i className={`fa-${inWishlist ? "solid" : "regular"} fa-heart`}></i>
                        </button>

                        {/* Image Container */}
                        <div className="ec-img-container" onClick={() => navigate(`/product/${p.slug}`)} style={{ cursor: "pointer" }}>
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
                        <div className="ec-card-body">
                          <div className="ec-product-brand">{p.brand || p.category?.name || "NovaNest"}</div>
                          <div className="ec-product-title" title={p.name} onClick={() => navigate(`/product/${p.slug}`)} style={{ cursor: "pointer" }}>
                            {p.name}
                          </div>

                          {/* Rating Pill */}
                          <div className="d-flex align-items-center">
                            <span className="rating-pill">
                              {p.rating || 4.5} <i className="fa-solid fa-star" style={{ fontSize: "0.65rem" }}></i>
                            </span>
                            <span className="rating-count">(124)</span>
                          </div>

                          {/* Pricing Row */}
                          <div className="ec-price-row">
                            <span className="ec-current-price">₹{p.price?.toLocaleString()}</span>
                            <span className="ec-mrp-price">₹{originalMrp.toLocaleString()}</span>
                            <span className="ec-discount-tag">Save ₹{(originalMrp - p.price).toLocaleString()}</span>
                          </div>

                          {/* Delivery Badge */}
                          <div className="ec-delivery-badge d-flex align-items-center gap-1">
                            <i className="fa-solid fa-truck-fast text-success me-1"></i>
                            <span>Est. Delivery by <strong>{new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</strong></span>
                          </div>

                          {/* Action Buttons */}
                          <div className="ec-card-actions">
                            <button
                              onClick={() => handleAddToCart(p)}
                              className="btn-ec-cart"
                            >
                              <i className="fa-solid fa-cart-shopping"></i> Add
                            </button>
                            <button
                              onClick={() => navigate(`/checkout/direct/${p._id}`)}
                              className="btn-ec-detail"
                              title="Buy Now (Direct Single-Item Order)"
                            >
                              Buy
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
        </div>
      </div>
    </Layout>
  );
};

export default HomePage;
