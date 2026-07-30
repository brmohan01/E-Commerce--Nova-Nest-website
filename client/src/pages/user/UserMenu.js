import React from "react";
import { NavLink } from "react-router-dom";

const UserMenu = () => {
  return (
    <div className="glass-card mb-4 p-3">
      <h6 className="fw-bold mb-3 pb-2 border-bottom text-dark px-2">
        <i className="fa-solid fa-user-gear me-2 text-primary"></i> Account Portal
      </h6>
      <div className="nav nav-pills flex-column gap-1">
        <NavLink to="/dashboard/user" end className="nav-link nav-link-custom text-start py-2">
          <i className="fa-solid fa-gauge me-2"></i> Dashboard Overview
        </NavLink>
        <NavLink to="/dashboard/user/profile" className="nav-link nav-link-custom text-start py-2">
          <i className="fa-solid fa-id-card me-2"></i> My Profile
        </NavLink>
        <NavLink to="/dashboard/user/orders" className="nav-link nav-link-custom text-start py-2">
          <i className="fa-solid fa-box-open me-2"></i> My Orders
        </NavLink>
        <NavLink to="/dashboard/user/settings" className="nav-link nav-link-custom text-start py-2">
          <i className="fa-solid fa-sliders me-2"></i> Settings & Preferences
        </NavLink>
      </div>
    </div>
  );
};

export default UserMenu;
