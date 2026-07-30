import express from "express";
import {
  getProductController,
  getSingleProductController,
  getProductByIdController,
  productCategoryController,
  productFiltersController,
  searchProductController,
  seedProductsController,
  createProductController,
  updateProductController,
  deleteProductController,
  addProductReviewController,
  createOrderController,
  resendNotificationController,
} from "../controllers/productController.js";
import { isAdmin, requireSignIn } from "../middlewares/authMiddleware.js";

const router = express.Router();

// routes
router.get("/get-product", getProductController);
router.get("/get-product/:slug", getSingleProductController);
router.get("/get-product-by-id/:id", getProductByIdController);
router.get("/product-category/:slug", productCategoryController);
router.post("/product-filters", productFiltersController);

router.get("/search/:keyword", searchProductController);
router.post("/seed", seedProductsController);

// Admin Product CRUD
router.post("/create-product", requireSignIn, isAdmin, createProductController);
router.put("/update-product/:pid", requireSignIn, isAdmin, updateProductController);
router.delete("/delete-product/:pid", requireSignIn, isAdmin, deleteProductController);

// Reviews & Checkout
router.post("/review/:pid", requireSignIn, addProductReviewController);
router.post("/order/create", requireSignIn, createOrderController);
router.post("/order/resend-notification", requireSignIn, resendNotificationController);

export default router;
