import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import AdminMenu from "./AdminMenu";
import { useAuth } from "../../context/auth";
import axios from "axios";

const CreateCategory = () => {
  const [auth] = useAuth();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [updatedName, setUpdatedName] = useState("");
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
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

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const { data } = await axios.post(
        "/api/v1/category/create-category",
        { name },
        { headers: { Authorization: auth?.token } }
      );
      setLoading(false);
      if (data?.success) {
        setName("");
        setToastMessage(`Category "${name}" created!`);
        setTimeout(() => setToastMessage(""), 3000);
        getAllCategories();
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.put(
        `/api/v1/category/update-category/${editingCategory._id}`,
        { name: updatedName },
        { headers: { Authorization: auth?.token } }
      );
      if (data?.success) {
        setEditingCategory(null);
        setToastMessage("Category Updated Successfully!");
        setTimeout(() => setToastMessage(""), 3000);
        getAllCategories();
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteCategory = async (id, catName) => {
    if (!window.confirm(`Delete category "${catName}"?`)) return;
    try {
      const { data } = await axios.delete(`/api/v1/category/delete-category/${id}`, {
        headers: { Authorization: auth?.token },
      });
      if (data?.success) {
        setToastMessage(`Category "${catName}" deleted`);
        setTimeout(() => setToastMessage(""), 3000);
        getAllCategories();
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Layout title="Manage Categories - Admin Panel">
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
            <div className="glass-card p-4 rounded-4 shadow-sm mb-4">
              <h4 className="fw-bold mb-4 pb-2 border-bottom">
                <i className="fa-solid fa-tags me-2 text-secondary"></i> Create New Category
              </h4>

              <form onSubmit={handleCreateCategory} className="mb-4">
                <div className="input-group">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter category name (e.g. Smart Watches)"
                    className="form-control form-control-luxe"
                  />
                  <button type="submit" disabled={loading} className="btn-primary-luxe px-4">
                    <i className="fa-solid fa-plus me-1"></i> Add Category
                  </button>
                </div>
              </form>

              <h5 className="fw-bold mb-3">Category List</h5>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small text-uppercase">
                    <tr>
                      <th>Name</th>
                      <th>Slug</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((c) => (
                      <tr key={c._id}>
                        <td className="fw-bold">{c.name}</td>
                        <td className="text-muted"><code>{c.slug}</code></td>
                        <td className="text-end">
                          <button
                            onClick={() => {
                              setEditingCategory(c);
                              setUpdatedName(c.name);
                            }}
                            className="btn btn-outline-info btn-sm me-2"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(c._id, c.name)}
                            className="btn btn-outline-danger btn-sm"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Category Modal */}
        {editingCategory && (
          <div className="modal show d-block tab-modal-backdrop" tabIndex="-1" style={{ backgroundColor: "rgba(15,23,42,0.7)" }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content rounded-4 border-0 shadow-lg">
                <div className="modal-header border-bottom p-4">
                  <h5 className="modal-title fw-bold">Edit Category</h5>
                  <button onClick={() => setEditingCategory(null)} type="button" className="btn-close"></button>
                </div>
                <form onSubmit={handleUpdateCategory}>
                  <div className="modal-body p-4">
                    <input
                      type="text"
                      required
                      value={updatedName}
                      onChange={(e) => setUpdatedName(e.target.value)}
                      className="form-control form-control-luxe"
                    />
                  </div>
                  <div className="modal-footer border-top p-3">
                    <button type="button" onClick={() => setEditingCategory(null)} className="btn btn-light rounded-pill px-4">
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary-luxe py-2 px-4">
                      Save Changes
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

export default CreateCategory;
