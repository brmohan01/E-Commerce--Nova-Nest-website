import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    products: [
      {
        product: {
          type: mongoose.ObjectId,
          ref: "Products",
          required: true,
        },
        quantity: {
          type: Number,
          default: 1,
        },
        price: {
          type: Number,
          required: true,
        },
      },
    ],
    payment: {
      success: {
        type: Boolean,
        default: true,
      },
      transactionId: {
        type: String,
        required: true,
      },
      method: {
        type: String,
        default: "Razorpay / Stripe",
      },
      amount: {
        type: Number,
        required: true,
      },
    },
    buyer: {
      type: mongoose.ObjectId,
      ref: "users",
      required: true,
    },
    status: {
      type: String,
      default: "Processing",
      enum: ["Not Processed", "Processing", "Shipped", "Out for Delivery", "Delivered", "Cancelled"],
    },
    trackingTimeline: [
      {
        status: {
          type: String,
          required: true,
        },
        message: {
          type: String,
          default: "",
        },
        location: {
          type: String,
          default: "Fulfillment Hub",
        },
        updatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    estimatedDeliveryDate: {
      type: Date,
      default: () => {
        const d = new Date();
        d.setDate(d.getDate() + 3);
        return d;
      },
    },
    shippingAddress: {
      address: String,
      city: String,
      postalCode: String,
      phone: String,
      latitude: Number,
      longitude: Number,
      liveLocation: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
