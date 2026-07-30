import express from "express";
import {
  categoryController,
  createCategoryController,
  singleCategoryController,
  updateCategoryController,
  deleteCategoryController,
} from "../controllers/categoryController.js";
import { isAdmin, requireSignIn } from "../middlewares/authMiddleware.js";

const router = express.Router();

// routes
// create category
router.post("/create-category", requireSignIn, isAdmin, createCategoryController);

// update category
router.put("/update-category/:id", requireSignIn, isAdmin, updateCategoryController);

// delete category
router.delete("/delete-category/:id", requireSignIn, isAdmin, deleteCategoryController);

// get All category
router.get("/get-category", categoryController);

// single category
router.get("/single-category/:slug", singleCategoryController);

export default router;
