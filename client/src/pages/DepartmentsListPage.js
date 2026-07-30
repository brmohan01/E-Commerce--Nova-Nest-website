import React, { useState, useEffect } from "react";
import Layout from "../components/Layout/Layout";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/cart";
import { useWishlist } from "../context/wishlist";

const departmentsData = [
  {
    id: "electronics",
    name: "Mobiles & Electronics",
    slug: "electronics",
    link: "/category/electronics",
    badge: "⚡ Hot Tech",
    badgeColor: "bg-primary",
    icon: "fa-laptop text-info",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
    desc: "Smartphones, ANC headphones, smartwatches, power banks & gaming keyboards.",
  },
  {
    id: "mens-fashion",
    name: "Men's Fashion & Apparel",
    slug: "mens-fashion",
    link: "/category/mens-fashion",
    badge: "👕 Trending",
    badgeColor: "bg-success",
    icon: "fa-shirt text-danger",
    image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=600&auto=format&fit=crop&q=80",
    desc: "Denim jackets, stretch chinos, polo t-shirts, leather biker jackets & kurtas.",
  },
  {
    id: "womens-fashion",
    name: "Women's Fashion & Ethnic",
    slug: "womens-fashion",
    link: "/category/womens-fashion",
    badge: "👗 New Styles",
    badgeColor: "bg-danger text-white",
    icon: "fa-person-dress text-danger",
    image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80",
    desc: "Summer sundresses, formal blazers, skinny jeans, kurti suits & silk sarees.",
  },
  {
    id: "shoes",
    name: "Shoes & Footwear Collection",
    slug: "shoes",
    link: "/category/shoes",
    badge: "👟 Footwear",
    badgeColor: "bg-warning text-dark",
    icon: "fa-shoe-prints text-warning",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80",
    desc: "Running sneakers, leather formal oxfords, canvas shoes, boots & ethnic juttis.",
  },
  {
    id: "beauty-care",
    name: "Beauty & Face Creams",
    slug: "beauty-care",
    link: "/category/beauty-care",
    badge: "💄 Glow Care",
    badgeColor: "bg-info text-dark",
    icon: "fa-sparkles text-danger",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80",
    desc: "Hyaluronic face creams & serums, argan oil hair masks & matte lipsticks.",
  },
  {
    id: "watches-jewelry",
    name: "Watches & Chains / Jewelry",
    slug: "watches-jewelry",
    link: "/category/watches-jewelry",
    badge: "💎 Luxury",
    badgeColor: "bg-dark text-warning border border-warning",
    icon: "fa-gem text-warning",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&auto=format&fit=crop&q=80",
    desc: "Stainless steel quartz watches, rose gold crystal timepieces & silver chain necklaces.",
  },
  {
    id: "home-kitchen",
    name: "Home & Kitchen Appliances",
    slug: "home-kitchen",
    link: "/category/home-kitchen",
    badge: "🛋️ Home",
    badgeColor: "bg-success",
    icon: "fa-couch text-success",
    image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=600&auto=format&fit=crop&q=80",
    desc: "Digital air fryers, vacuum flasks, non-stick cookware, espresso makers & bed sheets.",
  },
  {
    id: "slippers-slides",
    name: "Slippers & Slides",
    slug: "slippers-slides",
    link: "/category/slippers-slides",
    badge: "🩴 Comfort",
    badgeColor: "bg-secondary text-white",
    icon: "fa-box text-success",
    image: "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?w=600&auto=format&fit=crop&q=80",
    desc: "Ergonomic EVA slides, plush memory foam slippers & beach flip-flops.",
  },
];

const priceRanges = [
  { id: 1, name: "Under ₹500", array: [0, 500] },
  { id: 2, name: "₹500 to ₹1,000", array: [500, 1000] },
  { id: 3, name: "₹1,000 to ₹3,000", array: [1000, 3000] },
  { id: 4, name: "Over ₹3,000", array: [3000, 100000] },
];

const DepartmentsListPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [checkedCategories, setCheckedCategories] = useState([]);
  const [selectedPrice, setSelectedPrice] = useState([]);
  const [selectedRating, setSelectedRating] = useState(0);
  const [sortBy, setSortBy] = useState("featured");

  const [cart, setCart] = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [toastMessage, setToastMessage] = useState("");
  const navigate = useNavigate();

  // Fetch all categories and all products
  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [catRes, prodRes] = await Promise.all([
        axios.get("/api/v1/category/get-category"),
        axios.get("/api/v1/product/get-product"),
      ]);

      if (catRes.data?.success) setCategories(catRes.data.category || []);
      if (prodRes.data?.success) setProducts(prodRes.data.products || []);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Category checkbox handler
  const handleCategoryToggle = (catId) => {
    if (checkedCategories.includes(catId)) {
      setCheckedCategories(checkedCategories.filter((id) => id !== catId));
    } else {
      setCheckedCategories([...checkedCategories, catId]);
    }
  };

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

    setToastMessage(`"${p.name}" added to cart!`);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // Filter products matching search, checked categories, price, and rating
  const filteredProducts = products.filter((p) => {
    // Search keyword query
    let matchesSearch = true;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      matchesSearch =
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.category && p.category.name.toLowerCase().includes(q));
    }

    // Checked category filter
    let matchesCategory = true;
    if (checkedCategories.length > 0) {
      const pCatId = p.category?._id || p.category;
      matchesCategory = checkedCategories.includes(pCatId);
    }

    // Price range radio filter
    let matchesPrice = true;
    if (selectedPrice.length === 2) {
      matchesPrice = p.price >= selectedPrice[0] && p.price <= selectedPrice[1];
    }

    // Rating filter
    let matchesRating = true;
    if (selectedRating > 0) {
      matchesRating = (p.rating || 4.5) >= selectedRating;
    }

    return matchesSearch && matchesCategory && matchesPrice && matchesRating;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    if (sortBy === "rating") return (b.rating || 4.5) - (a.rating || 4.5);
    return 0;
  });

  const resetAllFilters = () => {
    setSearchQuery("");
    setCheckedCategories([]);
    setSelectedPrice([]);
    setSelectedRating(0);
    setSortBy("featured");
  };

  return (
    <Layout title="All Departments, Prices & Categories - NovaNest Store">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1200 }}>
          <div className="toast show ec-toast rounded-3 p-3 d-flex align-items-center gap-3 shadow-lg">
            <i className="fa-solid fa-circle-check text-success fs-4"></i>
            <div className="fw-semibold">{toastMessage}</div>
          </div>
        </div>
      )}

      {/* Hero Header Banner */}
      <div className="bg-primary text-white py-5 position-relative mb-4" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #2563eb 100%)" }}>
        <div className="container-fluid px-lg-5 text-center">
          <span className="badge bg-warning text-dark fw-bold px-3 py-1 text-uppercase rounded-pill mb-2">
            <i className="fa-solid fa-layer-group me-1"></i> Store Directory &amp; Full Catalog
          </span>
          <h1 className="display-5 fw-extrabold text-white mb-2">All Departments &amp; Products</h1>
          <p className="lead text-light opacity-90 mx-auto mb-4" style={{ maxWidth: "750px" }}>
            Explore everything: Men's &amp; Women's Fashion, Shoes, Chains &amp; Jewelry, Mobiles &amp; Electricals, Face Creams, Home &amp; Kitchen appliances, and more!
          </p>

          {/* Search Box */}
          <div className="mx-auto" style={{ maxWidth: "600px" }}>
            <div className="input-group input-group-lg shadow-lg rounded-pill overflow-hidden bg-white p-1">
              <span className="input-group-text bg-transparent border-0 text-muted ps-3">
                <i className="fa-solid fa-magnifying-glass"></i>
              </span>
              <input
                type="text"
                className="form-control border-0 shadow-none text-dark"
                placeholder="Search anything (e.g. shoes, chains, watches, face cream, air fryer, shirt)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="btn btn-link text-muted pe-3 text-decoration-none" onClick={() => setSearchQuery("")}>
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid px-lg-5 pb-5">
        {/* Department Quick Carousel Cards */}
        <div className="mb-5">
          <h5 className="fw-bold mb-3 d-flex align-items-center">
            <i className="fa-solid fa-grid-2 text-primary me-2"></i> Browse Department Categories
          </h5>
          <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-xl-4 g-3">
            {departmentsData.map((dept) => (
              <div className="col" key={dept.id}>
                <div
                  className="card h-100 border-0 shadow-sm rounded-3 overflow-hidden position-relative"
                  style={{ transition: "all 0.3s ease", cursor: "pointer" }}
                  onClick={() => navigate(dept.link)}
                >
                  <div className="position-relative overflow-hidden" style={{ height: "130px" }}>
                    <img
                      src={dept.image}
                      alt={dept.name}
                      className="w-100 h-100"
                      style={{ objectFit: "cover" }}
                    />
                    <span className={`position-absolute top-0 start-0 m-2 badge ${dept.badgeColor} fw-bold small rounded-pill shadow-sm`}>
                      {dept.badge}
                    </span>
                  </div>

                  <div className="card-body p-3">
                    <h6 className="fw-bold mb-1 text-dark d-flex align-items-center" style={{ fontSize: "0.88rem" }}>
                      <i className={`fa-solid ${dept.icon} me-1.5`}></i> {dept.name}
                    </h6>
                    <p className="text-muted small mb-2 text-truncate" style={{ fontSize: "0.75rem" }}>{dept.desc}</p>
                    <Link to={dept.link} className="text-primary fw-bold small text-decoration-none">
                      Shop Now <i className="fa-solid fa-chevron-right ms-1" style={{ fontSize: "0.65rem" }}></i>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Filters & Product Feed Section */}
        <div className="row g-4" id="all-products-grid">
          {/* Left Sidebar Filters */}
          <div className="col-lg-3 col-xl-2.5">
            <div className="filter-sidebar bg-white p-3 rounded-3 shadow-sm sticky-top" style={{ top: "80px" }}>
              <div className="filter-header d-flex align-items-center justify-content-between mb-3 border-bottom pb-2">
                <h6 className="fw-bold mb-0">
                  <i className="fa-solid fa-filter me-2 text-primary"></i> Catalog Filters
                </h6>
                {(checkedCategories.length > 0 || selectedPrice.length > 0 || selectedRating > 0 || searchQuery) && (
                  <button
                    onClick={resetAllFilters}
                    className="btn btn-sm btn-link text-danger p-0 text-decoration-none fw-bold"
                    style={{ fontSize: "0.8rem" }}
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Active Search Tag */}
              {searchQuery && (
                <div className="mb-3">
                  <div className="filter-section-title fw-bold text-dark mb-1">Search Keyword</div>
                  <span className="badge bg-primary text-white p-2 d-inline-flex align-items-center gap-2">
                    "{searchQuery}"
                    <i className="fa-solid fa-xmark cursor-pointer" onClick={() => setSearchQuery("")}></i>
                  </span>
                </div>
              )}

              {/* All Categories Checkboxes */}
              <div className="mb-4">
                <div className="filter-section-title fw-bold text-dark mb-2">All Departments &amp; Categories</div>
                <div style={{ maxHeight: "260px", overflowY: "auto" }}>
                  {categories.map((c) => (
                    <label key={c._id} className="filter-checkbox-item d-flex align-items-center gap-2 mb-2 cursor-pointer small">
                      <input
                        type="checkbox"
                        checked={checkedCategories.includes(c._id)}
                        onChange={() => handleCategoryToggle(c._id)}
                      />
                      <span>{c.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range Radios */}
              <div className="mb-4 border-top pt-3">
                <div className="filter-section-title fw-bold text-dark mb-2">Price Ranges</div>
                <label className="filter-checkbox-item d-flex align-items-center gap-2 mb-2 cursor-pointer small">
                  <input
                    type="radio"
                    name="allPricesRadio"
                    checked={selectedPrice.length === 0}
                    onChange={() => setSelectedPrice([])}
                  />
                  <span>All Prices</span>
                </label>
                {priceRanges.map((p) => (
                  <label key={p.id} className="filter-checkbox-item d-flex align-items-center gap-2 mb-2 cursor-pointer small">
                    <input
                      type="radio"
                      name="allPricesRadio"
                      checked={selectedPrice[0] === p.array[0] && selectedPrice[1] === p.array[1]}
                      onChange={() => setSelectedPrice(p.array)}
                    />
                    <span>{p.name}</span>
                  </label>
                ))}
              </div>

              {/* Customer Rating Filter */}
              <div className="border-top pt-3">
                <div className="filter-section-title fw-bold text-dark mb-2">Customer Rating</div>
                <label className="filter-checkbox-item d-flex align-items-center gap-2 mb-2 cursor-pointer small">
                  <input
                    type="radio"
                    name="ratingRadio"
                    checked={selectedRating === 0}
                    onChange={() => setSelectedRating(0)}
                  />
                  <span>All Ratings</span>
                </label>
                <label className="filter-checkbox-item d-flex align-items-center gap-2 mb-2 cursor-pointer small">
                  <input
                    type="radio"
                    name="ratingRadio"
                    checked={selectedRating === 4.7}
                    onChange={() => setSelectedRating(4.7)}
                  />
                  <span>⭐ 4.7 &amp; above (Top Rated)</span>
                </label>
                <label className="filter-checkbox-item d-flex align-items-center gap-2 cursor-pointer small">
                  <input
                    type="radio"
                    name="ratingRadio"
                    checked={selectedRating === 4.5}
                    onChange={() => setSelectedRating(4.5)}
                  />
                  <span>⭐ 4.5 &amp; above</span>
                </label>
              </div>
            </div>
          </div>

          {/* Right Product Feed */}
          <div className="col-lg-9 col-xl-9.5">
            {/* Toolbar */}
            <div className="bg-white rounded-3 p-3 shadow-sm mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="fw-semibold">
                Showing <span className="text-primary fw-bold">{sortedProducts.length}</span> Products Across All Departments
              </div>
              <div className="d-flex align-items-center gap-2">
                <label className="small text-muted fw-bold text-nowrap">Sort By:</label>
                <select
                  className="form-select form-select-sm border-secondary-subtle"
                  style={{ width: "170px" }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Featured Picks</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Customer Ratings</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}></div>
                <p className="mt-3 text-muted fw-semibold">Fetching all department products...</p>
              </div>
            ) : sortedProducts.length === 0 ? (
              <div className="bg-white rounded-3 shadow-sm text-center py-5 px-3">
                <i className="fa-solid fa-box-open text-secondary fs-1 mb-3"></i>
                <h5 className="fw-bold">No Products Found</h5>
                <p className="text-muted">No items matched your selected department filters or search query.</p>
                <button onClick={resetAllFilters} className="btn btn-primary fw-bold px-4 py-2 mt-2">
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-3">
                {sortedProducts.map((p) => {
                  const originalMrp = Math.round(p.price * 1.25);
                  const inWishlist = isInWishlist(p._id);

                  return (
                    <div className="col" key={p._id}>
                      <div className="ec-product-card h-100 bg-white rounded-3 shadow-sm border p-0 position-relative">
                        {/* Discount Tag */}
                        <div className="discount-ribbon">20% OFF</div>

                        {/* Wishlist Button */}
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
                            <div className="ec-product-brand">{p.brand || p.category?.name || "NovaNest"}</div>
                            <div
                              className="ec-product-title"
                              onClick={() => navigate(`/product/${p.slug}`)}
                              style={{ cursor: "pointer" }}
                            >
                              {p.name}
                            </div>

                            {/* Rating */}
                            <div className="d-flex align-items-center mb-2">
                              <span className="rating-pill me-1">
                                {p.rating || 4.5} <i className="fa-solid fa-star" style={{ fontSize: "0.65rem" }}></i>
                              </span>
                              <span className="rating-count">(120)</span>
                            </div>

                            {/* Price */}
                            <div className="ec-price-row mb-2">
                              <span className="ec-current-price">₹{p.price?.toLocaleString()}</span>
                              <span className="ec-mrp-price ms-2">₹{originalMrp.toLocaleString()}</span>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="ec-card-actions gap-2">
                            <button onClick={() => handleAddToCart(p)} className="btn-ec-cart">
                              <i className="fa-solid fa-cart-shopping me-1"></i> Add
                            </button>
                            <button
                              onClick={() => navigate(`/checkout/direct/${p._id}`)}
                              className="btn-ec-detail"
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

export default DepartmentsListPage;
