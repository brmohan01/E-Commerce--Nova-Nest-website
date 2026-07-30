import React, { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/auth";
import { useCart } from "../../context/cart";
import { useWishlist } from "../../context/wishlist";

const Header = () => {
  const [auth, setAuth] = useAuth();
  const [cart] = useCart();
  const { wishlist } = useWishlist();
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleLogout = () => {
    setAuth({
      ...auth,
      user: null,
      token: "",
    });
    localStorage.removeItem("auth");
    navigate("/login");
  };

  const calculateCartTotal = () => {
    return cart?.reduce((acc, item) => acc + (item.price * (item.cartQuantity || 1)), 0) || 0;
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/");
    }
  };

  return (
    <header className="header-wrapper">
      {/* Top Header Bar */}
      <div className="top-header-bar">
        <div className="container-fluid px-lg-5">
          <div className="row align-items-center g-2">
            {/* Professional Brand Logo */}
            <div className="col-auto col-md-2.5">
              <Link to="/" className="brand-logo-container">
                <span className="brand-logo-icon">
                  <i className="fa-solid fa-bag-shopping"></i>
                </span>
                <span>
                  Nova<span className="brand-logo-accent">Nest</span>
                  <span className="brand-store-tag">STORE</span>
                </span>
              </Link>
            </div>

            {/* Deliver To Location Widget */}
            <div className="col-auto d-none d-xl-block">
              <div className="deliver-to-widget">
                <i className="fa-solid fa-location-dot"></i>
                <div>
                  <div style={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 600 }}>Deliver to</div>
                  <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "0.82rem" }}>India (Pin: 560001)</div>
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="col col-md-5 col-lg-5 ms-lg-2">
              <form onSubmit={handleSearchSubmit} className="header-search-box">
                <select className="header-search-category d-none d-sm-block">
                  <option value="all">All Departments</option>
                  <option value="electronics">Mobiles &amp; Tech</option>
                  <option value="fashion">Men &amp; Women Fashion</option>
                  <option value="home">Home &amp; Kitchen</option>
                  <option value="footwear">Footwear</option>
                </select>
                <input
                  type="text"
                  className="header-search-input"
                  placeholder="Search 50,000+ authentic products, brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="header-search-btn" title="Search Store">
                  <i className="fa-solid fa-magnifying-glass"></i>
                </button>
              </form>
            </div>

            {/* User Actions: Account, Wishlist, Cart */}
            <div className="col-auto ms-auto d-flex align-items-center gap-2">
              {/* Account Menu */}
              {!auth?.user ? (
                <div className="d-flex align-items-center gap-2">
                  <Link to="/login" className="header-action-btn">
                    <i className="fa-solid fa-user me-1 text-primary fs-6"></i>
                    <span>Sign In</span>
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-sm fw-bold px-3 d-none d-sm-inline-block" style={{ borderRadius: "6px", backgroundColor: "#2563eb", borderColor: "#2563eb" }}>
                    Create Account
                  </Link>
                </div>
              ) : (
                <div className="dropdown">
                  <button
                    className="header-action-btn dropdown-toggle border-0 bg-transparent"
                    type="button"
                    id="accountMenu"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <i className="fa-solid fa-circle-user fs-5 text-primary"></i>
                    <div className="text-start d-none d-sm-block">
                      <div style={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 600 }}>Hello, {auth?.user?.name?.split(" ")[0]}</div>
                      <div style={{ fontWeight: 700, lineHeight: 1.1, color: "#0f172a", fontSize: "0.85rem" }}>Account &amp; Orders</div>
                    </div>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow-lg rounded-3 mt-2" aria-labelledby="accountMenu">
                    <li className="px-3 py-2 border-bottom bg-light">
                      <p className="mb-0 fw-bold text-dark">{auth?.user?.name}</p>
                      <small className="text-muted">{auth?.user?.email}</small>
                    </li>
                    <li>
                      <NavLink to={`/dashboard/${auth?.user?.role === 1 ? "admin" : "user"}`} className="dropdown-item py-2">
                        <i className="fa-solid fa-gauge me-2 text-primary"></i> Dashboard
                      </NavLink>
                    </li>
                    {auth?.user?.role === 1 ? (
                      <>
                        <li>
                          <NavLink to="/dashboard/admin/products" className="dropdown-item py-2">
                            <i className="fa-solid fa-boxes-stacked me-2 text-info"></i> Manage Products
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/dashboard/admin/create-product" className="dropdown-item py-2">
                            <i className="fa-solid fa-plus me-2 text-success"></i> Add Product
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/dashboard/admin/orders" className="dropdown-item py-2">
                            <i className="fa-solid fa-truck-fast me-2 text-warning"></i> Customer Orders
                          </NavLink>
                        </li>
                      </>
                    ) : (
                      <>
                        <li>
                          <NavLink to="/dashboard/user/orders" className="dropdown-item py-2">
                            <i className="fa-solid fa-box-open me-2 text-primary"></i> My Orders
                          </NavLink>
                        </li>
                        <li>
                          <NavLink to="/dashboard/user/profile" className="dropdown-item py-2">
                            <i className="fa-solid fa-user me-2 text-secondary"></i> My Profile
                          </NavLink>
                        </li>
                      </>
                    )}
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button onClick={handleLogout} className="dropdown-item py-2 text-danger">
                        <i className="fa-solid fa-right-from-bracket me-2"></i> Sign Out
                      </button>
                    </li>
                  </ul>
                </div>
              )}

              {/* Wishlist */}
              <Link to="/wishlist" className="header-action-btn position-relative" title="Wishlist">
                <i className="fa-solid fa-heart text-danger fs-5"></i>
                <span className="d-none d-md-inline ms-1" style={{ color: "#0f172a" }}>Wishlist</span>
                {wishlist?.length > 0 && (
                  <span className="badge-count ms-1">{wishlist?.length}</span>
                )}
              </Link>

              {/* Cart */}
              <Link to="/cart" className="header-action-btn position-relative" title="Shopping Cart">
                <i className="fa-solid fa-cart-shopping text-primary fs-5"></i>
                <div className="d-none d-md-block text-start ms-1">
                  <span className="d-block" style={{ fontSize: "0.68rem", color: "#64748b", fontWeight: 600 }}>My Cart</span>
                  <span style={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>₹{calculateCartTotal().toLocaleString()}</span>
                </div>
                {cart?.length > 0 && (
                  <span className="badge-count ms-1">{cart?.length}</span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Header Department Strip */}
      <nav className="category-strip">
        <div className="container-fluid px-lg-5">
          <div className="category-strip-container">
            <NavLink to="/departments" className={({ isActive }) => `category-strip-item ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-bars text-primary me-1"></i> All Departments
            </NavLink>
            <NavLink to="/mega-deals" className={({ isActive }) => `category-strip-item ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-bolt text-warning me-1"></i> Mega Deals
            </NavLink>
            <NavLink to="/category/electronics" className={({ isActive }) => `category-strip-item ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-laptop text-info me-1"></i> Mobiles &amp; Electronics
            </NavLink>
            <NavLink to="/category/mens-fashion" className={({ isActive }) => `category-strip-item ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-shirt text-danger me-1"></i> Fashion &amp; Apparel
            </NavLink>
            <NavLink to="/category/shoes" className={({ isActive }) => `category-strip-item ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-shoe-prints text-warning me-1"></i> Footwear Collection
            </NavLink>
            <NavLink to="/category/home-kitchen" className={({ isActive }) => `category-strip-item ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-couch text-success me-1"></i> Home &amp; Kitchen
            </NavLink>
            <NavLink to="/novanest-select" className={({ isActive }) => `category-strip-item ${isActive ? "active" : ""}`}>
              <i className="fa-solid fa-crown text-primary me-1"></i> NovaNest Select
            </NavLink>
          </div>
        </div>
      </nav>

    </header>
  );
};

export default Header;
