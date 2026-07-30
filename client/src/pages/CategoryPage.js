import React, { useState, useEffect } from "react";
import Layout from "../components/Layout/Layout";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { useCart } from "../context/cart";
import { useWishlist } from "../context/wishlist";

// Banner details mapping for departments
const categoryMeta = {
  electronics: {
    title: "Mobiles & Electronics Store",
    desc: "Explore smartphones, wireless noise-canceling headphones, smartwatches, power banks & gaming accessories.",
    bannerImg: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
    color: "#2563eb",
    icon: "fa-laptop",
    subCategories: ["All Tech", "Headphones", "Smartwatches", "Earbuds", "Power Banks", "Gaming"],
  },
  "mens-fashion": {
    title: "Men's Fashion & Apparel",
    desc: "Discover stylish denim jackets, stretch chinos, polo t-shirts, leather jackets & traditional kurtas.",
    bannerImg: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=800&auto=format&fit=crop&q=80",
    color: "#dc2626",
    icon: "fa-shirt",
    subCategories: ["All Men's Wear", "Jackets", "Chinos & Pants", "Polos & Shirts", "Ethnic Wear", "Hoodies"],
  },
  "womens-fashion": {
    title: "Women's Fashion & Ethnic Wear",
    desc: "Shop summer sundresses, elegant evening blazers, high-waist jeans, embroidered kurtis & soft silk sarees.",
    bannerImg: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&auto=format&fit=crop&q=80",
    color: "#db2777",
    icon: "fa-person-dress",
    subCategories: ["All Women's Wear", "Dresses", "Blazers", "Jeans", "Ethnic Suits", "Sarees"],
  },
  shoes: {
    title: "Shoes & Footwear Collection",
    desc: "Step up with performance running sneakers, classic leather oxfords, casual canvas shoes & outdoor boots.",
    bannerImg: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
    color: "#d97706",
    icon: "fa-shoe-prints",
    subCategories: ["All Footwear", "Running Sneakers", "Formal Oxfords", "Canvas Shoes", "Hiking Boots", "Juttis"],
  },
  "slippers-slides": {
    title: "Slippers & Comfort Slides",
    desc: "Ultra-soft ergonomic EVA slides, plush memory foam house slippers, leather moccasins & beach flip-flops.",
    bannerImg: "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?w=800&auto=format&fit=crop&q=80",
    color: "#059669",
    icon: "fa-box",
    subCategories: ["All Slides", "EVA Slides", "Plush House Slippers", "Leather Moccasins", "Flip-Flops"],
  },
  "home-kitchen": {
    title: "Home & Kitchen Appliances",
    desc: "Digital electric air fryers, vacuum flasks, non-stick cookware sets, espresso coffee makers & bed sheets.",
    bannerImg: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=800&auto=format&fit=crop&q=80",
    color: "#16a34a",
    icon: "fa-couch",
    subCategories: ["All Home & Kitchen", "Air Fryers", "Water Flasks", "Cookware", "Coffee Makers", "Bedsheets"],
  },
  "beauty-care": {
    title: "Beauty & Personal Care",
    desc: "Hydrating hyaluronic acid serums, organic argan oil hair masks, ionic hair dryers & matte lipstick sets.",
    bannerImg: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop&q=80",
    color: "#e11d48",
    icon: "fa-sparkles",
    subCategories: ["All Skincare & Beauty", "Serums", "Haircare Masks", "Hair Dryers", "Lipstick Sets"],
  },
  "sports-fitness": {
    title: "Sports & Fitness Gear",
    desc: "Premium non-slip yoga mats, adjustable dumbbell sets, muscle foam rollers & badminton racket sets.",
    bannerImg: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&auto=format&fit=crop&q=80",
    color: "#0284c7",
    icon: "fa-dumbbell",
    subCategories: ["All Fitness", "Yoga Mats", "Dumbbells", "Foam Rollers", "Badminton Rackets"],
  },
};

const CategoryPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [toastMessage, setToastMessage] = useState("");
  const [subFilter, setSubFilter] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [priceRadio, setPriceRadio] = useState([]);

  // Client-side helper fallback to filter products by department keywords
  const filterProductsBySlug = (allProds, targetSlug) => {
    const s = targetSlug.toLowerCase();
    return allProds.filter((p) => {
      const catName = (p.category?.name || "").toLowerCase();
      const pName = (p.name || "").toLowerCase();

      if (s.includes("electronics")) {
        return (
          catName.includes("electronics") ||
          catName.includes("gadget") ||
          pName.includes("headphone") ||
          pName.includes("watch") ||
          pName.includes("earbud") ||
          pName.includes("power bank") ||
          pName.includes("speaker") ||
          pName.includes("keyboard")
        );
      }
      if (s.includes("mens-fashion") || s === "fashion" || s === "fashion-apparel") {
        return (
          catName.includes("men") ||
          pName.includes("men") ||
          pName.includes("jacket") ||
          pName.includes("chino") ||
          pName.includes("polo") ||
          pName.includes("kurta") ||
          pName.includes("hoodie") ||
          pName.includes("shirt")
        );
      }
      if (s.includes("womens-fashion")) {
        return (
          catName.includes("women") ||
          pName.includes("women") ||
          pName.includes("sundress") ||
          pName.includes("blazer") ||
          pName.includes("jeans") ||
          pName.includes("kurti") ||
          pName.includes("sweater") ||
          pName.includes("saree")
        );
      }
      if (s.includes("shoes") || s.includes("footwear")) {
        return (
          catName.includes("shoe") ||
          catName.includes("footwear") ||
          pName.includes("sneaker") ||
          pName.includes("oxford") ||
          pName.includes("canvas") ||
          pName.includes("juttis") ||
          pName.includes("boot")
        );
      }
      if (s.includes("slippers") || s.includes("slides")) {
        return (
          catName.includes("slipper") ||
          catName.includes("slide") ||
          pName.includes("slide") ||
          pName.includes("slipper") ||
          pName.includes("flip-flop") ||
          pName.includes("moccasin")
        );
      }
      if (s.includes("home") || s.includes("kitchen")) {
        return (
          catName.includes("home") ||
          catName.includes("kitchen") ||
          pName.includes("air fryer") ||
          pName.includes("flask") ||
          pName.includes("cookware") ||
          pName.includes("coffee") ||
          pName.includes("bed sheet")
        );
      }
      if (s.includes("beauty")) {
        return (
          catName.includes("beauty") ||
          catName.includes("care") ||
          pName.includes("serum") ||
          pName.includes("hair") ||
          pName.includes("dryer") ||
          pName.includes("lipstick")
        );
      }
      if (s.includes("watches") || s.includes("jewelry")) {
        return (
          catName.includes("watch") ||
          catName.includes("jewelry") ||
          pName.includes("watch") ||
          pName.includes("necklace") ||
          pName.includes("pendant")
        );
      }
      return catName.includes(s.replace(/-/g, " ")) || pName.includes(s.replace(/-/g, " "));
    });
  };

  // Fetch products for category
  const getCategoryProducts = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/v1/product/product-category/${slug}`);
      if (data?.success && data?.products?.length > 0) {
        setCategory(data.category);
        setProducts(data.products);
      } else {
        const allRes = await axios.get("/api/v1/product/get-product");
        if (allRes.data?.success) {
          const matched = filterProductsBySlug(allRes.data.products || [], slug);
          setProducts(matched);
        }
      }
      setLoading(false);
    } catch (error) {
      console.log(error);
      try {
        const allRes = await axios.get("/api/v1/product/get-product");
        if (allRes.data?.success) {
          const matched = filterProductsBySlug(allRes.data.products || [], slug);
          setProducts(matched);
        }
      } catch (err) {
        console.log(err);
      }
      setLoading(false);
    }
  };

  useEffect(() => {
    setSubFilter("all");
    setPriceRadio([]);
    getCategoryProducts();
    // eslint-disable-next-line
  }, [slug]);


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

  // Get meta details or construct fallback
  const slugKey = slug === "fashion" || slug === "fashion-apparel" ? "mens-fashion" : slug === "footwear" || slug === "footwear-collection" ? "shoes" : slug;
  const meta = categoryMeta[slugKey] || {
    title: category?.name || slug.replace(/-/g, " ").toUpperCase(),
    desc: `Browse our curated collection of ${category?.name || slug.replace(/-/g, " ")} products with fast delivery and authentic brand warranty.`,
    bannerImg: "https://images.unsplash.com/photo-1498049860654-af1a5c566876?w=800&auto=format&fit=crop&q=80",
    color: "#2563eb",
    icon: "fa-bag-shopping",
    subCategories: ["All Products"],
  };


  // Filter products by subcategory keyword or price
  const filteredProducts = products.filter((p) => {
    let matchesSub = true;
    if (subFilter !== "all") {
      const keyword = subFilter.toLowerCase().replace("all ", "");
      matchesSub = p.name.toLowerCase().includes(keyword) || (p.description && p.description.toLowerCase().includes(keyword));
    }

    let matchesPrice = true;
    if (priceRadio.length === 2) {
      matchesPrice = p.price >= priceRadio[0] && p.price <= priceRadio[1];
    }

    return matchesSub && matchesPrice;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    if (sortBy === "rating") return (b.rating || 4.5) - (a.rating || 4.5);
    return 0;
  });

  return (
    <Layout title={`${meta.title} - NovaNest`}>
      {/* Toast Alert */}
      {toastMessage && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1200 }}>
          <div className="toast show ec-toast rounded-3 p-3 d-flex align-items-center gap-3 shadow-lg">
            <i className="fa-solid fa-circle-check text-success fs-4"></i>
            <div className="fw-semibold">{toastMessage}</div>
          </div>
        </div>
      )}

      {/* Dynamic Hero Banner */}
      <div
        className="text-white py-5 position-relative overflow-hidden mb-4"
        style={{
          background: `linear-gradient(135deg, #0f172a 0%, ${meta.color}dd 100%)`,
        }}
      >
        <div className="container-fluid px-lg-5 position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="badge bg-white text-dark fw-bold px-3 py-1 text-uppercase rounded-pill">
                  <i className={`fa-solid ${meta.icon} me-1`}></i> Department
                </span>
                <span className="text-white opacity-75 small">Verified Authentic</span>
              </div>
              <h1 className="display-5 fw-extrabold text-white mb-3">{meta.title}</h1>
              <p className="lead text-light opacity-90 mb-4">{meta.desc}</p>
            </div>

            <div className="col-lg-5 text-center">
              <img
                src={meta.bannerImg}
                alt={meta.title}
                className="img-fluid rounded-4 shadow-lg border border-white border-opacity-20"
                style={{ maxHeight: "250px", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid px-lg-5 pb-5">
        {/* Sub-category Pill Filter Strip */}
        {meta.subCategories && meta.subCategories.length > 1 && (
          <div className="bg-white rounded-3 p-3 shadow-sm mb-4">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="fw-bold small text-muted me-2">Explore Subcategories:</span>
              {meta.subCategories.map((sub, idx) => (
                <button
                  key={idx}
                  className={`btn btn-sm rounded-pill fw-bold ${subFilter === sub || (idx === 0 && subFilter === "all") ? "btn-primary" : "btn-light"}`}
                  onClick={() => setSubFilter(idx === 0 ? "all" : sub)}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="row g-4">
          {/* Left Sidebar Filters */}
          <div className="col-lg-3 col-xl-2.5">
            <div className="filter-sidebar sticky-top bg-white p-3 rounded-3 shadow-sm" style={{ top: "80px" }}>
              <div className="filter-header d-flex align-items-center justify-content-between mb-3 border-bottom pb-2">
                <h6 className="fw-bold mb-0">
                  <i className="fa-solid fa-filter me-2 text-primary"></i> Filters
                </h6>
                {(subFilter !== "all" || priceRadio.length > 0) && (
                  <button
                    onClick={() => { setSubFilter("all"); setPriceRadio([]); }}
                    className="btn btn-sm btn-link text-danger p-0 text-decoration-none fw-bold"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Price Range Filter */}
              <div className="mb-4">
                <div className="filter-section-title fw-bold text-dark mb-2">Price Range</div>
                <label className="filter-checkbox-item d-block mb-2 cursor-pointer">
                  <input
                    type="radio"
                    name="catPrice"
                    checked={priceRadio.length === 0}
                    onChange={() => setPriceRadio([])}
                    className="me-2"
                  />
                  <span>All Prices</span>
                </label>
                <label className="filter-checkbox-item d-block mb-2 cursor-pointer">
                  <input
                    type="radio"
                    name="catPrice"
                    checked={priceRadio[0] === 0 && priceRadio[1] === 1000}
                    onChange={() => setPriceRadio([0, 1000])}
                    className="me-2"
                  />
                  <span>Under ₹1,000</span>
                </label>
                <label className="filter-checkbox-item d-block mb-2 cursor-pointer">
                  <input
                    type="radio"
                    name="catPrice"
                    checked={priceRadio[0] === 1000 && priceRadio[1] === 3000}
                    onChange={() => setPriceRadio([1000, 3000])}
                    className="me-2"
                  />
                  <span>₹1,000 to ₹3,000</span>
                </label>
                <label className="filter-checkbox-item d-block cursor-pointer">
                  <input
                    type="radio"
                    name="catPrice"
                    checked={priceRadio[0] === 3000}
                    onChange={() => setPriceRadio([3000, 100000])}
                    className="me-2"
                  />
                  <span>Over ₹3,000</span>
                </label>
              </div>

              {/* Customer Guarantee */}
              <div className="p-3 bg-light rounded-3 text-center">
                <i className="fa-solid fa-shield-halved text-success fs-3 mb-2"></i>
                <div className="fw-bold small">100% Authentic Guarantee</div>
                <div className="text-muted small" style={{ fontSize: "0.72rem" }}>Direct brand warranty & 14-day easy return.</div>
              </div>
            </div>
          </div>

          {/* Right Product Grid */}
          <div className="col-lg-9 col-xl-9.5">
            {/* Toolbar */}
            <div className="bg-white rounded-3 p-3 shadow-sm mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="fw-semibold">
                Showing <span className="text-primary fw-bold">{sortedProducts.length}</span> Items in {meta.title}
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
                  <option value="rating">Highest Customer Rating</option>
                </select>
              </div>
            </div>

            {/* Product Cards */}
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}></div>
                <p className="mt-3 text-muted fw-semibold">Fetching products...</p>
              </div>
            ) : sortedProducts.length === 0 ? (
              <div className="bg-white rounded-3 shadow-sm text-center py-5 px-3">
                <i className="fa-solid fa-box-open text-secondary fs-1 mb-3"></i>
                <h5 className="fw-bold">No Products Found in This Category</h5>
                <p className="text-muted">Try clearing filters or checking other subcategories.</p>
                <button
                  className="btn btn-primary fw-bold px-4 py-2 mt-2"
                  onClick={() => { setSubFilter("all"); setPriceRadio([]); }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-3">
                {sortedProducts.map((p) => {
                  const originalMrp = Math.round(p.price * 1.25);
                  const inWishlist = isInWishlist(p._id);

                  return (
                    <div className="col" key={p._id}>
                      <div className="ec-product-card h-100 bg-white rounded-3 shadow-sm border p-0">
                        {/* Discount Tag */}
                        <div className="discount-ribbon">20% OFF</div>

                        {/* Floating Wishlist Button */}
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
                              <span className="rating-count">(110)</span>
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

export default CategoryPage;
