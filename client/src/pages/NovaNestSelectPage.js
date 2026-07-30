import React, { useState, useEffect } from "react";
import Layout from "../components/Layout/Layout";
import axios from "axios";
import { useCart } from "../context/cart";
import { useWishlist } from "../context/wishlist";
import { useNavigate } from "react-router-dom";

const NovaNestSelectPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [toastMessage, setToastMessage] = useState("");
  const navigate = useNavigate();

  const getSelectProducts = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/v1/product/get-product");
      if (data?.success) {
        // Filter products with rating >= 4.7 or featured
        const selectItems = (data?.products || []).filter(
          (p) => (p.rating || 4.5) >= 4.7 || p.featured === true
        );
        setProducts(selectItems.length > 0 ? selectItems : data?.products || []);
      }
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    getSelectProducts();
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

  return (
    <Layout title="👑 NovaNest Select - Premier Luxury & Handpicked Collection">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1200 }}>
          <div className="toast show ec-toast rounded-3 p-3 d-flex align-items-center gap-3 shadow-lg">
            <i className="fa-solid fa-crown text-primary fs-4"></i>
            <div className="fw-semibold">{toastMessage}</div>
          </div>
        </div>
      )}

      {/* Royal Gold/Dark Hero Section */}
      <div
        className="text-white py-5 position-relative overflow-hidden mb-4"
        style={{
          background: "linear-gradient(135deg, #090d16 0%, #1e293b 50%, #111827 100%)",
          borderBottom: "3px solid #eab308",
        }}
      >
        <div className="container-fluid px-lg-5 position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className="badge bg-warning text-dark fw-bold px-3 py-2 text-uppercase tracking-wider rounded-pill mb-3">
                <i className="fa-solid fa-crown me-1"></i> NovaNest Select Privilege
              </span>
              <h1 className="display-4 fw-extrabold mb-3 text-white">
                Handpicked Premium <span style={{ color: "#facc15" }}>Masterpieces</span>
              </h1>
              <p className="lead text-light opacity-90 mb-4">
                Curated exclusively for discerning buyers. Experience top 1% rated luxury items, zero-compromise build quality, and white-glove VIP support.
              </p>

              {/* VIP Benefits Grid */}
              <div className="row g-3 text-start">
                <div className="col-6 col-md-3">
                  <div className="bg-white bg-opacity-10 rounded-3 p-2 border border-warning border-opacity-30">
                    <div className="text-warning fw-bold small"><i className="fa-solid fa-truck-fast me-1"></i> 24-Hr Express</div>
                    <div className="text-light" style={{ fontSize: "0.72rem" }}>Priority Delivery</div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="bg-white bg-opacity-10 rounded-3 p-2 border border-warning border-opacity-30">
                    <div className="text-warning fw-bold small"><i className="fa-solid fa-shield-halved me-1"></i> 2-Yr Shield</div>
                    <div className="text-light" style={{ fontSize: "0.72rem" }}>Extended Warranty</div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="bg-white bg-opacity-10 rounded-3 p-2 border border-warning border-opacity-30">
                    <div className="text-warning fw-bold small"><i className="fa-solid fa-gem me-1"></i> 100% Authentic</div>
                    <div className="text-light" style={{ fontSize: "0.72rem" }}>Direct from Brands</div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="bg-white bg-opacity-10 rounded-3 p-2 border border-warning border-opacity-30">
                    <div className="text-warning fw-bold small"><i className="fa-solid fa-coins me-1"></i> 10% Cashback</div>
                    <div className="text-light" style={{ fontSize: "0.72rem" }}>VIP Loyalty Reward</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-5 text-center">
              <img
                src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&auto=format&fit=crop&q=80"
                alt="NovaNest Select Collection"
                className="img-fluid rounded-4 shadow-lg border border-warning border-opacity-40"
                style={{ maxHeight: "290px", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid px-lg-5 pb-5">
        {/* Header bar */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <h4 className="fw-extrabold mb-1">
              <i className="fa-solid fa-crown text-warning me-2"></i> Select Verified Collection
            </h4>
            <p className="text-muted small mb-0">Showing top customer-rated authentic luxury items</p>
          </div>
          <span className="badge bg-dark text-warning border border-warning px-3 py-2 fw-bold">
            {products.length} Premium Items Available
          </span>
        </div>

        {/* Product Cards Grid */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-warning" role="status" style={{ width: "3rem", height: "3rem" }}></div>
            <p className="mt-3 text-muted fw-semibold">Curating Select Collection...</p>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-4">
            {products.map((p) => {
              const originalMrp = Math.round(p.price * 1.25);
              const inWishlist = isInWishlist(p._id);

              return (
                <div className="col" key={p._id}>
                  <div
                    className="ec-product-card h-100 position-relative rounded-3 bg-white shadow-sm border border-warning border-opacity-40"
                    style={{ transition: "all 0.3s ease" }}
                  >
                    {/* Select Badge */}
                    <div
                      className="position-absolute top-0 start-0 m-2 px-2 py-1 rounded-pill text-dark fw-bold small shadow-sm"
                      style={{ background: "linear-gradient(90deg, #facc15 0%, #eab308 100%)", zIndex: 3, fontSize: "0.72rem" }}
                    >
                      <i className="fa-solid fa-crown me-1"></i> SELECT VIP
                    </div>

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

                    {/* Image */}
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
                        <div className="ec-product-brand text-warning fw-extrabold small mb-1">
                          👑 {p.brand || "NovaNest Premium"}
                        </div>
                        <div
                          className="ec-product-title fw-bold text-dark mb-2"
                          onClick={() => navigate(`/product/${p.slug}`)}
                          style={{ cursor: "pointer" }}
                        >
                          {p.name}
                        </div>

                        {/* Rating */}
                        <div className="d-flex align-items-center mb-2">
                          <span className="rating-pill bg-dark text-warning border border-warning px-2 py-0.5 rounded small me-2 fw-bold">
                            {p.rating || 4.9} <i className="fa-solid fa-star" style={{ fontSize: "0.65rem" }}></i>
                          </span>
                          <span className="text-muted small">Verified Select Quality</span>
                        </div>

                        {/* Price */}
                        <div className="ec-price-row mb-2">
                          <span className="ec-current-price fs-5 fw-extrabold text-dark">₹{p.price?.toLocaleString()}</span>
                          <span className="ec-mrp-price text-decoration-line-through text-muted small ms-2">₹{originalMrp.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="ec-card-actions d-flex gap-2 mt-2">
                        <button onClick={() => handleAddToCart(p)} className="btn btn-dark text-warning btn-sm fw-bold flex-grow-1 border-warning">
                          <i className="fa-solid fa-cart-shopping me-1"></i> Add
                        </button>
                        <button
                          onClick={() => navigate(`/checkout/direct/${p._id}`)}
                          className="btn btn-warning btn-sm fw-bold text-dark"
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

export default NovaNestSelectPage;
