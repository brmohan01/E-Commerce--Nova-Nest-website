import userModel from "../models/userModel.js";
import { comparePassword, hashPassword } from "./../helpers/authHelper.js";
import JWT from "jsonwebtoken";

export const registerController = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;
    //validations
    if (!name) {
      return res.status(400).send({ success: false, message: "Name is Required" });
    }
    if (!email) {
      return res.status(400).send({ success: false, message: "Email is Required" });
    }
    if (!password) {
      return res.status(400).send({ success: false, message: "Password is Required" });
    }
    if (!phone) {
      return res.status(400).send({ success: false, message: "Phone no is Required" });
    }
    if (!address) {
      return res.status(400).send({ success: false, message: "Address is Required" });
    }
    //check user
    const exisitingUser = await userModel.findOne({ email });
    //exisiting user
    if (exisitingUser) {
      return res.status(200).send({
        success: false,
        message: "Email is already registered. Please login.",
      });
    }
    //register user
    const hashedPassword = await hashPassword(password);
    //save
    const user = await new userModel({
      name,
      email,
      phone,
      address,
      password: hashedPassword,
    }).save();

    res.status(201).send({
      success: true,
      message: "User Registered Successfully",
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in Registration: " + error.message,
      error,
    });
  }
};

//POST LOGIN
export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;
    //validation
    if (!email || !password) {
      return res.status(404).send({
        success: false,
        message: "Invalid email or password",
      });
    }
    //check user
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).send({
        success: false,
        message: "Email is not registerd",
      });
    }
    const match = await comparePassword(password, user.password);
    if (!match) {
      return res.status(200).send({
        success: false,
        message: "Invalid Password",
      });
    }
    //token
    const token = await JWT.sign({ _id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.status(200).send({
      success: true,
      message: "login successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in login",
      error,
    });
  }
};

//test controller
export const testController = (req, res) => {
  try {
    res.send("Protected Routes");
  } catch (error) {
    console.log(error);
    res.send({ error });
  }
};

// update profile
export const updateProfileController = async (req, res) => {
  try {
    const { name, email, password, address, phone } = req.body;
    const user = await userModel.findById(req.user._id);
    // password check
    if (password && password.length < 6) {
      return res.json({ error: "Password is required and 6 characters long minimum" });
    }
    const hashedPassword = password ? await hashPassword(password) : undefined;
    const updatedUser = await userModel.findByIdAndUpdate(
      req.user._id,
      {
        name: name || user.name,
        password: hashedPassword || user.password,
        phone: phone || user.phone,
        address: address || user.address,
      },
      { new: true }
    );
    res.status(200).send({
      success: true,
      message: "Profile Updated Successfully",
      updatedUser: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        address: updatedUser.address,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(400).send({
      success: false,
      message: "Error While Updating Profile",
      error,
    });
  }
};

// Get User Orders
export const getOrdersController = async (req, res) => {
  try {
    const Order = (await import("../models/orderModel.js")).default;
    const orders = await Order.find({ buyer: req.user._id })
      .populate("products.product")
      .populate("buyer", "name")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error While Getting Orders",
      error,
    });
  }
};

// Get All Orders (Admin)
export const getAllOrdersController = async (req, res) => {
  try {
    const Order = (await import("../models/orderModel.js")).default;
    const orders = await Order.find({})
      .populate("products.product")
      .populate("buyer", "name email phone")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error While Getting All Orders",
      error,
    });
  }
};

// Update Order Status (Admin)
export const orderStatusController = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, message, location } = req.body;
    const Order = (await import("../models/orderModel.js")).default;

    let defaultMsg = "Order status updated to " + status;
    let defaultLoc = "Fulfillment Hub";

    if (status === "Processing") {
      defaultMsg = "Order is being packed and prepared for dispatch.";
      defaultLoc = "Fulfillment Hub";
    } else if (status === "Shipped") {
      defaultMsg = "Package handed over to courier partner. In Transit.";
      defaultLoc = "Logistics Express Facility";
    } else if (status === "Out for Delivery") {
      defaultMsg = "Package is out for delivery with your local delivery agent.";
      defaultLoc = "Local City Hub";
    } else if (status === "Delivered") {
      defaultMsg = "Package delivered successfully to the recipient.";
      defaultLoc = "Destination Address";
    } else if (status === "Cancelled") {
      defaultMsg = "Order cancelled and refund process initiated.";
      defaultLoc = "Customer Care Center";
    }

    const timelineEntry = {
      status,
      message: message || defaultMsg,
      location: location || defaultLoc,
      updatedAt: new Date(),
    };

    const orders = await Order.findByIdAndUpdate(
      orderId,
      {
        status,
        $push: { trackingTimeline: timelineEntry },
      },
      { new: true }
    );

    // Trigger Email and SMS notifications for status update
    const { sendOrderNotifications } = await import("../helpers/notificationHelper.js");
    sendOrderNotifications(orderId, "status_updated").catch((err) =>
      console.log("[STATUS NOTIFICATION ERROR]", err)
    );

    res.json(orders);
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error While Updating Order Status",
      error,
    });
  }
};

// Get All Users (Admin)
export const getAllUsersController = async (req, res) => {
  try {
    const users = await userModel.find({}).select("-password").sort({ createdAt: -1 });
    res.status(200).send({
      success: true,
      message: "All Users List Fetched Successfully",
      users,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error While Fetching Users",
      error,
    });
  }
};

// Update User Role (Admin)
export const updateUserRoleController = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    const user = await userModel.findByIdAndUpdate(userId, { role }, { new: true }).select("-password");
    res.status(200).send({
      success: true,
      message: "User Role Updated Successfully",
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error While Updating User Role",
      error,
    });
  }
};

// Delete User (Admin)
export const deleteUserController = async (req, res) => {
  try {
    const { userId } = req.params;
    await userModel.findByIdAndDelete(userId);
    res.status(200).send({
      success: true,
      message: "User Account Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error While Deleting User",
      error,
    });
  }
};

// Get All Transactions (Admin)
export const getAllTransactionsController = async (req, res) => {
  try {
    const Order = (await import("../models/orderModel.js")).default;
    const orders = await Order.find({})
      .populate("buyer", "name email phone")
      .select("payment buyer createdAt status _id")
      .sort({ createdAt: -1 });

    const transactions = orders.map((o) => ({
      _id: o._id,
      transactionId: o.payment?.transactionId || `TXN-${o._id.toString().substring(0, 8)}`,
      amount: o.payment?.amount || 0,
      method: o.payment?.method || "Online Payment",
      success: o.payment?.success ?? true,
      buyer: o.buyer,
      orderStatus: o.status,
      createdAt: o.createdAt,
    }));

    res.status(200).send({
      success: true,
      message: "Transactions Fetched Successfully",
      transactions,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error While Fetching Transactions",
      error,
    });
  }
};

// Get Admin Dashboard Analytics (Admin)
export const getAdminAnalyticsController = async (req, res) => {
  try {
    const Order = (await import("../models/orderModel.js")).default;
    const Product = (await import("../models/productModel.js")).default;
    const Category = (await import("../models/categoryModel.js")).default;

    const [usersCount, productsCount, categoriesCount, orders] = await Promise.all([
      userModel.countDocuments({}),
      Product.countDocuments({}),
      Category.countDocuments({}),
      Order.find({}).populate("products.product", "name price category").sort({ createdAt: -1 }),
    ]);

    const totalRevenue = orders.reduce((acc, curr) => acc + (curr.payment?.amount || 0), 0);
    const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

    // Status distribution
    const statusCounts = {
      "Not Processed": 0,
      Processing: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
    };
    orders.forEach((o) => {
      if (statusCounts[o.status] !== undefined) {
        statusCounts[o.status]++;
      }
    });

    // Top selling products count map
    const productSalesMap = {};
    orders.forEach((o) => {
      o.products?.forEach((item) => {
        const prodId = item.product?._id?.toString() || item.product;
        const prodName = item.product?.name || "Product";
        if (!productSalesMap[prodId]) {
          productSalesMap[prodId] = { name: prodName, count: 0, revenue: 0 };
        }
        productSalesMap[prodId].count += item.quantity || 1;
        productSalesMap[prodId].revenue += (item.price || item.product?.price || 0) * (item.quantity || 1);
      });
    });

    const topProducts = Object.values(productSalesMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    res.status(200).send({
      success: true,
      analytics: {
        usersCount,
        productsCount,
        categoriesCount,
        ordersCount: orders.length,
        totalRevenue,
        avgOrderValue,
        statusCounts,
        topProducts,
        recentOrders: orders.slice(0, 5),
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error While Fetching Admin Analytics",
      error,
    });
  }
};


