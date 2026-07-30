import React, { useState } from "react";
import Layout from "../../components/Layout/Layout";
import UserMenu from "./UserMenu";

const Settings = () => {
  const [emailNotif, setEmailNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const handleSaveSettings = () => {
    setToastMsg("Preferences saved successfully!");
    setTimeout(() => setToastMsg(""), 3000);
  };

  return (
    <Layout title="Settings & Preferences - NovaNest">
      <div className="container py-4">
        {toastMsg && (
          <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1100 }}>
            <div className="toast show bg-dark text-white rounded-3 shadow-lg p-3 d-flex align-items-center gap-2">
              <i className="fa-solid fa-circle-check text-success fs-4 me-1"></i>
              <div>{toastMsg}</div>
            </div>
          </div>
        )}

        <div className="row g-4">
          <div className="col-lg-3">
            <UserMenu />
          </div>

          <div className="col-lg-9">
            <div className="glass-card">
              <h4 className="fw-bold mb-3 pb-2 border-bottom">
                <i className="fa-solid fa-sliders me-2 text-primary"></i> Account Settings & Security
              </h4>

              {/* Notification Preferences */}
              <div className="mb-4">
                <h6 className="fw-bold text-dark mb-3">Notification Preferences</h6>
                <div className="form-check form-switch mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id="emailNotifSwitch"
                    checked={emailNotif}
                    onChange={(e) => setEmailNotif(e.target.checked)}
                  />
                  <label className="form-check-label fw-semibold text-secondary" htmlFor="emailNotifSwitch">
                    Email Notifications for Promo Deals & Special Discounts
                  </label>
                </div>

                <div className="form-check form-switch mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id="smsNotifSwitch"
                    checked={smsNotif}
                    onChange={(e) => setSmsNotif(e.target.checked)}
                  />
                  <label className="form-check-label fw-semibold text-secondary" htmlFor="smsNotifSwitch">
                    SMS Order Tracking & Delivery Updates
                  </label>
                </div>
              </div>

              {/* Security & 2FA */}
              <div className="mb-4 pt-3 border-top">
                <h6 className="fw-bold text-dark mb-3">Security & Authentication</h6>
                <div className="form-check form-switch mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id="2faSwitch"
                    checked={twoFactor}
                    onChange={(e) => setTwoFactor(e.target.checked)}
                  />
                  <label className="form-check-label fw-semibold text-secondary" htmlFor="2faSwitch">
                    Enable Two-Factor Authentication (2FA) for Login
                  </label>
                </div>
              </div>

              {/* Account Danger Zone */}
              <div className="p-3 bg-danger-subtle rounded-3 border border-danger-subtle">
                <h6 className="fw-bold text-danger mb-1">Danger Zone</h6>
                <p className="small text-muted mb-2">Once deleted, your order history and account details cannot be recovered.</p>
                <button className="btn btn-outline-danger btn-sm rounded-pill px-3">
                  Deactivate Account
                </button>
              </div>

              <div className="mt-4 pt-3 border-top text-end">
                <button onClick={handleSaveSettings} className="btn-primary-luxe py-2 px-4">
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Settings;
