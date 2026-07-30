import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      {/* Back to Top Button Bar */}
      <div className="back-to-top-btn" onClick={scrollToTop}>
        <i className="fa-solid fa-angle-up me-2"></i> Back to Top
      </div>

      <footer className="footer-custom">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-3 col-md-6">
              <h6 className="text-white text-uppercase">Get to Know Us</h6>
              <ul className="list-unstyled">
                <li><Link to="/about">About NovaNest</Link></li>
                <li><Link to="/contact">Careers &amp; Press</Link></li>
                <li><Link to="/policy">Corporate Governance</Link></li>
                <li><Link to="/policy">NovaNest Cares</Link></li>
              </ul>
            </div>

            <div className="col-lg-3 col-md-6">
              <h6 className="text-white text-uppercase">Connect with Us</h6>
              <ul className="list-unstyled">
                <li><a href="#facebook"><i className="fa-brands fa-facebook-f me-2 text-primary"></i> Facebook</a></li>
                <li><a href="#twitter"><i className="fa-brands fa-x-twitter me-2 text-info"></i> Twitter / X</a></li>
                <li><a href="#instagram"><i className="fa-brands fa-instagram me-2 text-danger"></i> Instagram</a></li>
                <li><a href="#linkedin"><i className="fa-brands fa-linkedin-in me-2 text-primary"></i> LinkedIn</a></li>
              </ul>
            </div>

            <div className="col-lg-3 col-md-6">
              <h6 className="text-white text-uppercase">Let Us Help You</h6>
              <ul className="list-unstyled">
                <li><Link to="/dashboard/user/orders">Your Account &amp; Orders</Link></li>
                <li><Link to="/cart">Returns &amp; Replacement Center</Link></li>
                <li><Link to="/contact">Help &amp; Customer Support</Link></li>
                <li><Link to="/policy">Privacy &amp; Security Policy</Link></li>
              </ul>
            </div>

            <div className="col-lg-3 col-md-6">
              <h6 className="text-white text-uppercase">Subscribe &amp; Save</h6>
              <p className="small text-muted mb-3">Get exclusive offers, weekly coupons, and new product announcements straight to your inbox.</p>
              <div className="input-group mb-3">
                <input type="email" className="form-control form-control-sm bg-dark text-white border-secondary" placeholder="Your email address" />
                <button className="btn btn-warning btn-sm fw-bold" type="button">Subscribe</button>
              </div>
            </div>
          </div>

          <hr className="border-secondary my-4" />

          <div className="d-flex flex-column flex-md-row align-items-center justify-content-between small text-muted">
            <div className="d-flex align-items-center gap-2 mb-2 mb-md-0">
              <i className="fa-solid fa-bag-shopping text-warning fs-5"></i>
              <span className="fw-bold text-white fs-6">NovaNest</span>
              <span>&copy; {new Date().getFullYear()} NovaNest Inc. or its affiliates. All rights reserved.</span>
            </div>
            <div className="d-flex align-items-center gap-3 fs-4">
              <i className="fa-brands fa-cc-visa text-white" title="Visa"></i>
              <i className="fa-brands fa-cc-mastercard text-white" title="Mastercard"></i>
              <i className="fa-brands fa-cc-paypal text-white" title="PayPal"></i>
              <i className="fa-brands fa-cc-apple-pay text-white" title="Apple Pay"></i>
              <span className="badge bg-secondary text-white fs-6">UPI / COD</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
