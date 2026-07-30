import React, { useState } from "react";
import Layout from "../components/Layout/Layout";
import { useWishlist } from "../context/wishlist";
import { useCart } from "../context/cart";
import { useNavigate, Link } from "react-router-dom";

const Wishlist = () => {
  const { wishlist, toggleWishlist } = useWishlist();
  const [cart, setCart] = useCart();
  const [toastMessage, setToastMessage] = useState("");
  const navigate = useNavigate();

  const handleMoveToCart = (p) => {
    let updatedCart = [...cart];
    const existingIndex = updatedCart.findIndex((item) => item._id === p._id);
    if (existingIndex > -1) {
      updatedCart[existingIndex].cartQuantity = (updatedCart[existingIndex].cartQuantity || 1) + 1;
    } else {
      updatedCart.push({ ...p, cartQuantity: 1 });
    }
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));

    // Remove from wishlist
    toggleWishlist(p);

    setToastMessage(`Moved "${p.name}" to Cart!`);
    setTimeout(() => setToastMessage(""), 3000);
  };

  return (
    <Layout title="My Wishlist - NovaNest">
      {toastMessage && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1200 }}>
          <div className="toast show ec-toast rounded-3 p-3 d-flex align-items-center gap-3">
            <i className="fa-solid fa-circle-check text-warning fs-4"></i>
            <div className="fw-semibold">{toastMessage}</div>
          </div>
        </div>
      )}

      <div className="container py-4">
        <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom">
          <div>
            <h3 className="fw-bold mb-1" style={{ fontFamily: "var(--font-heading)" }}>
              My Wishlist ({wishlist.length})
            </h3>
            <p className="text-muted small mb-0">
              {wishlist.length ? "Items saved to your wishlist can be moved to cart anytime." : "Your wishlist is currently empty."}
            </p>
          </div>
          <button onClick={() => navigate(-1)} className="btn btn-outline-dark btn-sm rounded-2 px-3 fw-bold">
            <i className="fa-solid fa-arrow-left me-1"></i> Back
          </button>
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-white rounded-3 p-5 text-center shadow-sm my-4">
            <i className="fa-solid fa-heart-crack text-danger display-2 mb-3" style={{ opacity: 0.3 }}></i>
            <h4 className="fw-bold text-dark">Your Wishlist is Empty!</h4>
            <p className="text-muted mb-4">Explore items and click the heart icon to save your favorite products.</p>
            <Link to="/" className="btn btn-warning btn-lg fw-bold px-4 py-2" style={{ borderRadius: "6px" }}>
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-3">
            {wishlist.map((p) => {
              const originalMrp = Math.round(p.price * 1.25);

              return (
                <div key={p._id} className="col">
                  <div className="ec-product-card">
                    {/* Delete button */}
                    <button
                      onClick={() => toggleWishlist(p)}
                      className="wishlist-float-btn text-danger active"
                      title="Remove from Wishlist"
                    >
                      <i className="fa-solid fa-xmark"></i>
                    </button>

                    {/* Image */}
                    <div className="ec-img-container" onClick={() => navigate(`/product/${p.slug}`)} style={{ cursor: "pointer" }}>
                      <img
                        src={p.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80"}
                        className="ec-product-img"
                        alt={p.name}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80";
                        }}
                      />
                    </div>

                    {/* Card Content */}
                    <div className="ec-card-body">
                      <div className="ec-product-brand">{p.brand || p.category?.name || "NovaNest"}</div>
                      <div className="ec-product-title" title={p.name} onClick={() => navigate(`/product/${p.slug}`)} style={{ cursor: "pointer" }}>
                        {p.name}
                      </div>

                      <div className="ec-price-row">
                        <span className="ec-current-price">₹{p.price?.toLocaleString()}</span>
                        <span className="ec-mrp-price">₹{originalMrp.toLocaleString()}</span>
                      </div>

                      <div className="ec-card-actions mt-3">
                        <button
                          onClick={() => handleMoveToCart(p)}
                          className="btn-ec-cart text-center justify-content-center"
                        >
                          <i className="fa-solid fa-cart-shopping me-1"></i> Move to Cart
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

export default Wishlist;
