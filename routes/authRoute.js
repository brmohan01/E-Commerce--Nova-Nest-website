import express from "express";
import {
  registerController,
  loginController,
  testController,
  updateProfileController,
  getOrdersController,
  getAllOrdersController,
  orderStatusController,
  getAllUsersController,
  updateUserRoleController,
  deleteUserController,
  getAllTransactionsController,
  getAdminAnalyticsController,
} from "../controllers/authController.js";
import { isAdmin, requireSignIn } from "../middlewares/authMiddleware.js";

//router object
const router = express.Router();

//routing
//REGISTER || METHOD POST
router.post("/register", registerController);

//LOGIN || POST
router.post("/login", loginController);

//test routes
router.get("/test", requireSignIn, isAdmin, testController);

//protected User route auth
router.get("/user-auth", requireSignIn, (req, res) => {
  res.status(200).send({ ok: true });
});

//protected Admin route auth
router.get("/admin-auth", requireSignIn, isAdmin, (req, res) => {
  res.status(200).send({ ok: true });
});

//update profile
router.put("/profile", requireSignIn, updateProfileController);

//orders
router.get("/orders", requireSignIn, getOrdersController);

//all orders (admin)
router.get("/all-orders", requireSignIn, isAdmin, getAllOrdersController);

// order status update (admin)
router.put("/order-status/:orderId", requireSignIn, isAdmin, orderStatusController);

// all users list (admin)
router.get("/all-users", requireSignIn, isAdmin, getAllUsersController);

// update user role (admin)
router.put("/update-user-role/:userId", requireSignIn, isAdmin, updateUserRoleController);

// delete user (admin)
router.delete("/delete-user/:userId", requireSignIn, isAdmin, deleteUserController);

// transactions (admin)
router.get("/all-transactions", requireSignIn, isAdmin, getAllTransactionsController);

// analytics (admin)
router.get("/analytics", requireSignIn, isAdmin, getAdminAnalyticsController);

export default router;

