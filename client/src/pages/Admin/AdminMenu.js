import React from "react";
import { NavLink } from "react-router-dom";

const AdminMenu = () => {
  return (
    <div className="glass-card p-3 rounded-4 shadow-sm mb-4">
      <div className="d-flex align-items-center gap-2 mb-3 px-2 border-bottom pb-2">
        <i className="fa-solid fa-user-shield text-danger fs-5"></i>
        <h6 className="fw-bold mb-0 text-dark uppercase small" style={{ letterSpacing: "1px" }}>
          ADMIN CONTROL PANEL
        </h6>
      </div>
      <div className="nav flex-column nav-pills gap-1">
        <NavLink to="/dashboard/admin" end className="nav-link nav-link-custom">
          <i className="fa-solid fa-chart-line me-2 text-primary"></i> Analytics & Overview
        </NavLink>
        <NavLink to="/dashboard/admin/users" className="nav-link nav-link-custom">
          <i className="fa-solid fa-users me-2 text-purple" style={{ color: "#6f42c1" }}></i> User Details & Roles
        </NavLink>
        <NavLink to="/dashboard/admin/products" className="nav-link nav-link-custom">
          <i className="fa-solid fa-boxes-stacked me-2 text-info"></i> Product Catalog
        </NavLink>
        <NavLink to="/dashboard/admin/create-product" className="nav-link nav-link-custom">
          <i className="fa-solid fa-plus me-2 text-success"></i> Add Product
        </NavLink>
        <NavLink to="/dashboard/admin/create-category" className="nav-link nav-link-custom">
          <i className="fa-solid fa-tags me-2 text-secondary"></i> Categories
        </NavLink>
        <NavLink to="/dashboard/admin/orders" className="nav-link nav-link-custom">
          <i className="fa-solid fa-truck-fast me-2 text-warning"></i> Customer Orders
        </NavLink>
        <NavLink to="/dashboard/admin/transactions" className="nav-link nav-link-custom">
          <i className="fa-solid fa-receipt me-2 text-danger"></i> Transactions
        </NavLink>
      </div>
    </div>
  );
};

export default AdminMenu;
