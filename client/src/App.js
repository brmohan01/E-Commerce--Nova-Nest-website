import React from "react";
import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Policy from "./pages/Policy";
import Pagenotfound from "./pages/Pagenotfound";
import Register from "./pages/Auth/Register";
import Login from "./pages/Auth/Login";
import ProductDetails from "./pages/ProductDetails";
import CartPage from "./pages/CartPage";
import Wishlist from "./pages/Wishlist";
import DirectCheckoutPage from "./pages/DirectCheckoutPage";
import MegaDealsPage from "./pages/MegaDealsPage";
import NovaNestSelectPage from "./pages/NovaNestSelectPage";
import CategoryPage from "./pages/CategoryPage";
import DepartmentsListPage from "./pages/DepartmentsListPage";

import Dashboard from "./pages/user/Dashboard";
import Profile from "./pages/user/Profile";
import Orders from "./pages/user/Orders";
import Settings from "./pages/user/Settings";

import AdminRoute from "./components/Routes/AdminRoute";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import CreateProduct from "./pages/Admin/CreateProduct";
import AdminProducts from "./pages/Admin/AdminProducts";
import AdminOrders from "./pages/Admin/AdminOrders";
import CreateCategory from "./pages/Admin/CreateCategory";
import AdminUsers from "./pages/Admin/AdminUsers";
import AdminTransactions from "./pages/Admin/AdminTransactions";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/mega-deals" element={<MegaDealsPage />} />
      <Route path="/novanest-select" element={<NovaNestSelectPage />} />
      <Route path="/departments" element={<DepartmentsListPage />} />
      <Route path="/category/:slug" element={<CategoryPage />} />
      <Route path="/product/:slug" element={<ProductDetails />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout/direct/:id" element={<DirectCheckoutPage />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      
      {/* User Dashboard Routes */}
      <Route path="/dashboard/user" element={<Dashboard />} />
      <Route path="/dashboard/user/profile" element={<Profile />} />
      <Route path="/dashboard/user/orders" element={<Orders />} />
      <Route path="/dashboard/user/settings" element={<Settings />} />

      {/* Admin Dashboard Routes (Protected) */}
      <Route path="/dashboard" element={<AdminRoute />}>
        <Route path="admin" element={<AdminDashboard />} />
        <Route path="admin/users" element={<AdminUsers />} />
        <Route path="admin/create-product" element={<CreateProduct />} />
        <Route path="admin/products" element={<AdminProducts />} />
        <Route path="admin/orders" element={<AdminOrders />} />
        <Route path="admin/transactions" element={<AdminTransactions />} />
        <Route path="admin/create-category" element={<CreateCategory />} />
      </Route>

      {/* Fallback Direct Admin Access if needed */}
      <Route path="/dashboard/admin" element={<AdminDashboard />} />

      {/* Information Routes */}
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/policy" element={<Policy />} />
      <Route path="*" element={<Pagenotfound />} />
    </Routes>
  );
}

export default App;
