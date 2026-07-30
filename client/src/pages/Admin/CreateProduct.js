import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout/Layout";
import AdminMenu from "./AdminMenu";
import { useAuth } from "../../context/auth";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const CreateProduct = () => {
  const [auth] = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState("");
  const [image, setImage] = useState("");
  const [brand, setBrand] = useState("");
  const [featured, setFeatured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    getAllCategories();
  }, []);

  const getAllCategories = async () => {
    try {
      const { data } = await axios.get("/api/v1/category/get-category");
      if (data?.success) {
        setCategories(data?.category);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // Handle Image File Upload with FileReader
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size exceeds 5MB limit. Please choose a smaller image.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const { data } = await axios.post(
        "/api/v1/product/create-product",
        {
          name,
          description,
          price: Number(price),
          category,
          quantity: Number(quantity),
          image,
          brand,
          featured,
        },
        { headers: { Authorization: auth?.token } }
      );
      setLoading(false);

      if (data?.success) {
        setToastMessage(`Product "${name}" created successfully!`);
        setTimeout(() => {
          navigate("/dashboard/admin/products");
        }, 1500);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
    }
  };

  return (
    <Layout title="Add Product - Admin Panel">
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
              <h4 className="fw-bold mb-4 pb-2 border-bottom">
                <i className="fa-solid fa-plus-circle me-2 text-success"></i> Add New Product
              </h4>

              <form onSubmit={handleCreateProduct}>
                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="form-label text-muted small fw-bold">PRODUCT NAME</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Classic Cotton Denim Shirt"
                      className="form-control form-control-luxe"
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label text-muted small fw-bold">CATEGORY</label>
                    <select
                      required
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="form-select form-control-luxe"
                    >
                      <option value="">Select Category</option>
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label text-muted small fw-bold">PRICE (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g. 1499"
                      className="form-control form-control-luxe"
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label text-muted small fw-bold">STOCK QUANTITY</label>
                    <input
                      type="number"
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g. 50"
                      className="form-control form-control-luxe"
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label text-muted small fw-bold">BRAND</label>
                    <input
                      type="text"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="e.g. UrbanStyle"
                      className="form-control form-control-luxe"
                    />
                  </div>

                  {/* Image Upload or URL Input */}
                  <div className="col-12">
                    <label className="form-label text-muted small fw-bold">PRODUCT IMAGE</label>
                    <div className="row g-3 align-items-center">
                      <div className="col-md-6">
                        <label className="btn btn-outline-primary w-100 p-3 rounded-3 cursor-pointer text-center">
                          <i className="fa-solid fa-cloud-arrow-up fs-3 d-block mb-1"></i>
                          Upload Image File (PNG/JPG)
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileUpload}
                            style={{ display: "none" }}
                          />
                        </label>
                      </div>

                      <div className="col-md-6">
                        <input
                          type="text"
                          value={image}
                          onChange={(e) => setImage(e.target.value)}
                          placeholder="Or paste Image URL (https://...)"
                          className="form-control form-control-luxe"
                        />
                      </div>
                    </div>

                    {/* Live Image Preview */}
                    {image && (
                      <div className="mt-3 text-center p-3 bg-light rounded-3 border position-relative d-inline-block">
                        <small className="text-muted d-block mb-2 font-weight-bold">Live Image Preview:</small>
                        <img
                          src={image}
                          alt="Preview"
                          className="rounded-3 shadow-sm"
                          style={{ maxHeight: "180px", maxWidth: "100%", objectFit: "cover" }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="col-12">
                    <label className="form-label text-muted small fw-bold">DESCRIPTION</label>
                    <textarea
                      rows={4}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Enter detailed product features and specifications..."
                      className="form-control form-control-luxe"
                    />
                  </div>

                  <div className="col-12">
                    <div className="form-check form-switch mt-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="featuredSwitch"
                        checked={featured}
                        onChange={(e) => setFeatured(e.target.checked)}
                      />
                      <label className="form-check-label fw-bold text-dark" htmlFor="featuredSwitch">
                        Mark as Featured Product on Home Page 🔥
                      </label>
                    </div>
                  </div>

                  <div className="col-12 mt-4 pt-3 border-top">
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary-luxe py-3 px-5 fs-6"
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Saving Product...
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-check me-2"></i> Save & Publish Product
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CreateProduct;
