import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import AdminMenu from "./AdminMenu";
import { useAuth } from "../../context/auth";
import axios from "axios";

const AdminProducts = () => {
  const [auth] = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState("");

  // Edit Modal state
  const [editProduct, setEditProduct] = useState(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editQuantity, setEditQuantity] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImage, setEditImage] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    getAllProducts();
    getAllCategories();
  }, []);

  const getAllCategories = async () => {
    try {
      const { data } = await axios.get("/api/v1/category/get-category");
      if (data?.success) setCategories(data?.category);
    } catch (error) {
      console.log(error);
    }
  };

  const getAllProducts = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/v1/product/get-product");
      setLoading(false);
      if (data?.success) setProducts(data?.products);
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size exceeds 5MB limit. Please choose a smaller image.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete product "${name}"?`)) return;
    try {
      const { data } = await axios.delete(`/api/v1/product/delete-product/${id}`, {
        headers: { Authorization: auth?.token },
      });
      if (data?.success) {
        setToastMessage(`Deleted "${name}"`);
        setTimeout(() => setToastMessage(""), 3000);
        getAllProducts();
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleOpenEditModal = (p) => {
    setEditProduct(p);
    setEditName(p.name);
    setEditPrice(p.price);
    setEditQuantity(p.quantity);
    setEditCategory(p.category?._id || "");
    setEditDescription(p.description);
    setEditImage(p.image);
  };

  const handleUpdateProductSubmit = async (e) => {
    e.preventDefault();
    try {
      setUpdating(true);
      const { data } = await axios.put(
        `/api/v1/product/update-product/${editProduct._id}`,
        {
          name: editName,
          price: Number(editPrice),
          quantity: Number(editQuantity),
          category: editCategory,
          description: editDescription,
          image: editImage,
        },
        { headers: { Authorization: auth?.token } }
      );
      setUpdating(false);
      if (data?.success) {
        setEditProduct(null);
        setToastMessage("Product Updated Successfully!");
        setTimeout(() => setToastMessage(""), 3000);
        getAllProducts();
      }
    } catch (error) {
      setUpdating(false);
      console.log(error);
    }
  };

  return (
    <Layout title="Manage Products - Admin Panel">
      {toastMessage && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1100 }}>
          <div className="toast show bg-dark text-white rounded-3 shadow-lg p-3 d-flex align-items-center gap-2">
            <i className="fa-solid fa-circle-check text-success fs-4 me-2"></i>
            <div>{toastMessage}</div>
          </div>
        </div>
      )}

      <div className="container py-4">
        <div className="row g-4">
          <div className="col-lg-3">
            <AdminMenu />
          </div>

          <div className="col-lg-9">
            <div className="glass-card p-4 rounded-4 shadow-sm">
              <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom">
                <h4 className="fw-bold mb-0">
                  <i className="fa-solid fa-boxes-stacked me-2 text-info"></i> Manage Products ({products.length})
                </h4>
              </div>

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light small text-uppercase">
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p._id}>
                          <td>
                            <div className="d-flex align-items-center gap-3">
                              <img
                                src={p.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=80&auto=format&fit=crop&q=80"}
                                alt={p.name}
                                className="rounded-3"
                                style={{ width: "48px", height: "48px", objectFit: "cover" }}
                              />
                              <div>
                                <h6 className="fw-bold mb-0 text-truncate" style={{ maxWidth: "220px" }}>{p.name}</h6>
                                <small className="text-muted">{p.brand}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-light text-dark border">
                              {p.category?.name || "Unassigned"}
                            </span>
                          </td>
                          <td className="fw-bold text-primary">₹{p.price}</td>
                          <td>
                            <span className={`badge ${p.quantity > 0 ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"}`}>
                              {p.quantity} in stock
                            </span>
                          </td>
                          <td className="text-end">
                            <button
                              onClick={() => handleOpenEditModal(p)}
                              className="btn btn-outline-info btn-sm me-2"
                              title="Edit Product"
                            >
                              <i className="fa-solid fa-pen-to-square"></i> Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p._id, p.name)}
                              className="btn btn-outline-danger btn-sm"
                              title="Delete Product"
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Edit Product Modal */}
        {editProduct && (
          <div className="modal show d-block tab-modal-backdrop" tabIndex="-1" style={{ backgroundColor: "rgba(15,23,42,0.7)" }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content rounded-4 border-0 shadow-lg">
                <div className="modal-header border-bottom p-4">
                  <h5 className="modal-title fw-bold">Edit Product: {editProduct.name}</h5>
                  <button onClick={() => setEditProduct(null)} type="button" className="btn-close"></button>
                </div>
                <form onSubmit={handleUpdateProductSubmit}>
                  <div className="modal-body p-4">
                    <div className="row g-3">
                      <div className="col-md-8">
                        <label className="form-label small fw-bold">PRODUCT NAME</label>
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="form-control form-control-luxe"
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small fw-bold">CATEGORY</label>
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                          className="form-select form-control-luxe"
                        >
                          <option value="">Select Category</option>
                          {categories.map((c) => (
                            <option key={c._id} value={c._id}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-bold">PRICE (₹)</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="form-control form-control-luxe"
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-bold">STOCK QUANTITY</label>
                        <input
                          type="number"
                          required
                          value={editQuantity}
                          onChange={(e) => setEditQuantity(e.target.value)}
                          className="form-control form-control-luxe"
                        />
                      </div>

                      {/* Image Upload or URL */}
                      <div className="col-12">
                        <label className="form-label small fw-bold">PRODUCT IMAGE</label>
                        <div className="row g-2 align-items-center">
                          <div className="col-md-5">
                            <label className="btn btn-outline-primary w-100 p-2 text-center cursor-pointer">
                              <i className="fa-solid fa-cloud-arrow-up me-1"></i> Upload File
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileUpload}
                                style={{ display: "none" }}
                              />
                            </label>
                          </div>
                          <div className="col-md-7">
                            <input
                              type="text"
                              value={editImage}
                              onChange={(e) => setEditImage(e.target.value)}
                              placeholder="Or Image URL"
                              className="form-control form-control-luxe"
                            />
                          </div>
                        </div>
                        {editImage && (
                          <div className="mt-2 text-center">
                            <img
                              src={editImage}
                              alt="Preview"
                              className="rounded-3 border shadow-sm"
                              style={{ maxHeight: "120px", objectFit: "cover" }}
                            />
                          </div>
                        )}
                      </div>

                      <div className="col-12">
                        <label className="form-label small fw-bold">DESCRIPTION</label>
                        <textarea
                          rows={3}
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="form-control form-control-luxe"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer border-top p-3">
                    <button type="button" onClick={() => setEditProduct(null)} className="btn btn-light rounded-pill px-4">
                      Cancel
                    </button>
                    <button type="submit" disabled={updating} className="btn-primary-luxe py-2 px-4">
                      {updating ? "Saving Changes..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminProducts;
