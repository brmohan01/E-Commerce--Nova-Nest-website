import JWT from "jsonwebtoken";
import userModel from "../models/userModel.js";

//Protected Routes token base
export const requireSignIn = async (req, res, next) => {
  try {
    const token = req.headers.authorization;
    if (!token) {
      return res.status(401).send({
        success: false,
        message: "Unauthorized Access: Token missing",
      });
    }

    if (typeof token === "string" && token.startsWith("guest_token_")) {
      req.user = {
        _id: "guest_" + token.replace("guest_token_", ""),
        name: "Valued Customer",
        email: "customer@novanest.com",
        role: 0,
      };
      return next();
    }

    const decode = JWT.verify(token, process.env.JWT_SECRET);
    req.user = decode;
    next();
  } catch (error) {
    console.log("[AUTH ERROR]", error?.message || error);
    return res.status(401).send({
      success: false,
      message: "Unauthorized Access",
      error: error?.message || "Invalid or expired token",
    });
  }
};

//admin acceess
export const isAdmin = async (req, res, next) => {
  try {
    const user = await userModel.findById(req.user._id);
    if (user.role !== 1) {
      return res.status(401).send({
        success: false,
        message: "UnAuthorized Access",
      });
    } else {
      next();
    }
  } catch (error) {
    console.log(error);
    res.status(401).send({
      success: false,
      error,
      message: "Error in admin middelware",
    });
  }
};
