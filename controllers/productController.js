import mongoose from "mongoose";
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import categoryModel from "../models/categoryModel.js";
import orderModel from "../models/orderModel.js";
import { sendOrderNotifications } from "../helpers/notificationHelper.js";

// Helper function to generate slug without external library dependency if needed
const slugifyText = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
};

// Demo Seed Products Data
const demoCategories = [
  { name: "Men's Fashion" },
  { name: "Women's Fashion" },
  { name: "Kids' Fashion" },
  { name: "Shoes & Footwear" },
  { name: "Slippers & Slides" },
  { name: "Electronics & Gadgets" },
  { name: "Accessories" },
];

const demoProductsData = [
  {
    name: "Classic Denim Jacket for Men",
    description: "Premium quality blue denim jacket with durable stitching and modern fit for casual wear.",
    price: 2499,
    categoryName: "Men's Fashion",
    quantity: 45,
    image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80",
    rating: 4.8,
    brand: "UrbanDenim",
    featured: true,
  },
  {
    name: "Men's Slim Fit Cotton Chino Pants",
    description: "Versatile and comfortable stretch cotton chinos suitable for work and weekend outings.",
    price: 1299,
    categoryName: "Men's Fashion",
    quantity: 60,
    image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80",
    rating: 4.6,
    brand: "StyleCraft",
    featured: false,
  },
  {
    name: "Men's Premium Cotton Polo T-Shirt",
    description: "Breathable 100% pique cotton polo t-shirt with ribbed collar and comfortable fit.",
    price: 599,
    categoryName: "Men's Fashion",
    quantity: 85,
    image: "https://images.unsplash.com/photo-1625910513413-7422ed1eb221?auto=format&fit=crop&w=800&q=80",
    rating: 4.7,
    brand: "Gentleman Co.",
    featured: true,
  },
  {
    name: "Women's Floral Summer Sundress",
    description: "Lightweight and flowy floral dress with adjustable shoulder straps, perfect for warm days.",
    price: 1299,
    categoryName: "Women's Fashion",
    quantity: 50,
    image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80",
    rating: 4.8,
    brand: "BloomFashion",
    featured: true,
  },
  {
    name: "Women's Elegant Evening Blazer",
    description: "Tailored double-breasted blazer ideal for office elegance or evening occasions.",
    price: 2199,
    categoryName: "Women's Fashion",
    quantity: 35,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80",
    rating: 4.7,
    brand: "VogueStyle",
    featured: true,
  },
  {
    name: "Men's Performance Running Sneakers",
    description: "Lightweight cushioned mesh running shoes designed for ultimate speed and shock absorption.",
    price: 2299,
    categoryName: "Shoes & Footwear",
    quantity: 50,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    rating: 4.9,
    brand: "RunPro",
    featured: true,
  },
  {
    name: "Unisex Comfort Ergonomic Slide Sandals",
    description: "Non-slip waterproof EVA cushion slides designed for indoor pool and outdoor relaxation.",
    price: 399,
    categoryName: "Slippers & Slides",
    quantity: 120,
    image: "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=800&q=80",
    rating: 4.8,
    brand: "CloudWalk",
    featured: true,
  },
  {
    name: "Ultra Wireless Active Noise-Canceling Headphones",
    description: "Studio quality Bluetooth headphones with ANC, 40-hour battery life, and deep bass boost.",
    price: 2499,
    categoryName: "Electronics & Gadgets",
    quantity: 35,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
    rating: 4.8,
    brand: "AudioPro",
    featured: true,
  },
];

// Seed Data Endpoint
export const seedProductsController = async (req, res) => {
  try {
    // Check if products exist
    const count = await productModel.countDocuments();
    if (count > 0) {
      return res.status(200).send({
        success: true,
        message: "Database already populated",
        count,
      });
    }

    // Create Categories
    const categoryMap = {};
    for (const cat of demoCategories) {
      let existingCat = await categoryModel.findOne({ name: cat.name });
      if (!existingCat) {
        existingCat = await new categoryModel({
          name: cat.name,
          slug: slugifyText(cat.name),
        }).save();
      }
      categoryMap[cat.name] = existingCat._id;
    }

    // Insert Products
    const productsToInsert = demoProductsData.map((p) => ({
      ...p,
      slug: slugifyText(p.name),
      category: categoryMap[p.categoryName],
    }));

    await productModel.insertMany(productsToInsert);

    res.status(201).send({
      success: true,
      message: "Successfully seeded sample categories and products!",
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      error: error.message,
      message: "Error in seeding products",
    });
  }
};

// Get All Products
export const getProductController = async (req, res) => {
  try {
    // Auto-seed if database is empty when fetching products
    const count = await productModel.countDocuments();
    if (count === 0) {
      // Auto seed
      const catObj = await categoryModel.findOneAndUpdate(
        { name: "Electronics" },
        { name: "Electronics", slug: "electronics" },
        { upsert: true, new: true }
      );
      const categoryMap = { Electronics: catObj._id };

      for (const catName of ["Fashion", "Accessories", "Gaming", "Home & Living"]) {
        const c = await categoryModel.findOneAndUpdate(
          { name: catName },
          { name: catName, slug: slugifyText(catName) },
          { upsert: true, new: true }
        );
        categoryMap[catName] = c._id;
      }

      const productsToInsert = demoProductsData.map((p) => ({
        ...p,
        slug: slugifyText(p.name),
        category: categoryMap[p.categoryName],
      }));
      await productModel.insertMany(productsToInsert);
    }

    const products = await productModel
      .find({})
      .populate("category")
      .sort({ createdAt: -1 });

    res.status(200).send({
      success: true,
      countTotal: products.length,
      message: "All Products list",
      products,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in getting products",
      error: error.message,
    });
  }
};

// Single Product
export const getSingleProductController = async (req, res) => {
  try {
    const product = await productModel
      .findOne({ slug: req.params.slug })
      .populate("category");
    res.status(200).send({
      success: true,
      message: "Single Product Fetched",
      product,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error while getting single product",
      error: error.message,
    });
  }
};

// Get Product by ID or Slug
export const getProductByIdController = async (req, res) => {
  try {
    let product = await productModel.findById(req.params.id).populate("category");
    if (!product) {
      product = await productModel.findOne({ slug: req.params.id }).populate("category");
    }
    res.status(200).send({
      success: true,
      message: "Single Product Fetched by ID",
      product,
    });
  } catch (error) {
    try {
      const product = await productModel.findOne({ slug: req.params.id }).populate("category");
      return res.status(200).send({
        success: true,
        message: "Single Product Fetched by Slug",
        product,
      });
    } catch (err) {
      res.status(500).send({
        success: false,
        message: "Error getting product by ID",
        error: error.message,
      });
    }
  }
};

// Filter Products
export const productFiltersController = async (req, res) => {
  try {
    const { checked, radio, keyword } = req.body;
    let args = {};

    if (checked && checked.length > 0) args.category = checked;
    if (radio && radio.length === 2) {
      args.price = { $gte: radio[0], $lte: radio[1] };
    }
    if (keyword && keyword.trim() !== "") {
      args.$or = [
        { name: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ];
    }

    const products = await productModel.find(args).populate("category");
    res.status(200).send({
      success: true,
      products,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error filtering products",
      error: error.message,
    });
  }
};

// Search Product
export const searchProductController = async (req, res) => {
  try {
    const { keyword } = req.params;
    const results = await productModel
      .find({
        $or: [
          { name: { $regex: keyword, $options: "i" } },
          { description: { $regex: keyword, $options: "i" } },
        ],
      })
      .populate("category");
    res.json(results);
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in Search Product API",
      error: error.message,
    });
  }
};

// Create Product (Admin)
export const createProductController = async (req, res) => {
  try {
    const { name, description, price, category, quantity, image, brand, featured, shipping } = req.body;

    if (!name || !description || !price || !category || quantity === undefined) {
      return res.status(400).send({ error: "All required fields must be provided" });
    }

    const slug = slugifyText(name);
    const product = new productModel({
      name,
      slug,
      description,
      price,
      category,
      quantity,
      image: image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
      brand: brand || "Generic",
      featured: featured || false,
      shipping: shipping !== undefined ? shipping : true,
    });

    await product.save();
    res.status(201).send({
      success: true,
      message: "Product Created Successfully",
      product,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      error: error.message,
      message: "Error creating product",
    });
  }
};

// Update Product (Admin)
export const updateProductController = async (req, res) => {
  try {
    const { name, description, price, category, quantity, image, brand, featured, shipping } = req.body;
    const { pid } = req.params;

    const updatedData = { ...req.body };
    if (name) updatedData.slug = slugifyText(name);

    const product = await productModel.findByIdAndUpdate(
      pid,
      updatedData,
      { new: true }
    );

    res.status(200).send({
      success: true,
      message: "Product Updated Successfully",
      product,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      error: error.message,
      message: "Error updating product",
    });
  }
};

// Delete Product (Admin)
export const deleteProductController = async (req, res) => {
  try {
    const { pid } = req.params;
    await productModel.findByIdAndDelete(pid);
    res.status(200).send({
      success: true,
      message: "Product Deleted Successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      error: error.message,
      message: "Error deleting product",
    });
  }
};

// Add Product Review (Customer)
export const addProductReviewController = async (req, res) => {
  try {
    const { rating, comment, images } = req.body;
    const { pid } = req.params;

    const product = await productModel.findById(pid);
    if (!product) {
      return res.status(404).send({ success: false, message: "Product not found" });
    }

    // Verify item has been delivered to customer before accepting feedback
    const Order = (await import("../models/orderModel.js")).default;
    const deliveredOrder = await Order.findOne({
      buyer: req.user._id,
      "products.product": pid,
      status: "Delivered",
    });

    if (!deliveredOrder && req.user?.role !== 1) {
      return res.status(400).send({
        success: false,
        message: "Feedback & review option becomes available once the item is delivered to you.",
      });
    }

    const reviewImages = Array.isArray(images) ? images : (images ? [images] : []);

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      alreadyReviewed.rating = Number(rating);
      alreadyReviewed.comment = comment;
      if (reviewImages.length > 0) {
        alreadyReviewed.images = reviewImages;
      }
      alreadyReviewed.createdAt = new Date();
    } else {
      const review = {
        name: req.user.name || "Verified Customer",
        rating: Number(rating),
        comment,
        images: reviewImages,
        user: req.user._id,
        createdAt: new Date(),
      };
      product.reviews.push(review);
    }

    product.numReviews = product.reviews.length;
    product.rating = (
      product.reviews.reduce((acc, item) => item.rating + acc, 0) /
      product.reviews.length
    ).toFixed(1);

    await product.save();
    res.status(201).send({
      success: true,
      message: "Review added successfully",
      product,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      error: error.message,
      message: "Error adding review",
    });
  }
};

// Create Order (Checkout / Razorpay / Stripe Payment)
export const createOrderController = async (req, res) => {
  try {
    const { cart, paymentMethod, shippingAddress, totalAmount, transactionId: reqTxnId } = req.body;

    if (!cart || cart.length === 0) {
      return res.status(400).send({ success: false, message: "Cart is empty" });
    }

    const products = cart.map((item) => ({
      product: item._id,
      quantity: item.cartQuantity || item.quantity || 1,
      price: item.price,
    }));

    const transactionId = reqTxnId || "TXN_" + Math.random().toString(36).substr(2, 9).toUpperCase();

    // Ensure buyer is a valid MongoDB ObjectId (support guest accounts without breaking Mongoose schema)
    let buyerId = req.user?._id;
    if (!buyerId || !mongoose.Types.ObjectId.isValid(buyerId)) {
      let guestUser = await userModel.findOne({ email: "customer@novanest.com" });
      if (!guestUser) {
        guestUser = await new userModel({
          name: "Valued Customer",
          email: "customer@novanest.com",
          phone: shippingAddress?.phone || "9876543210",
          address: shippingAddress?.address || "123 High Street",
          password: "guestpassword123",
        }).save();
      }
      buyerId = guestUser._id;
    }

    const initialStatus = "Processing";
    const estDate = new Date();
    estDate.setDate(estDate.getDate() + 3);

    const order = await new orderModel({
      products,
      payment: {
        success: true,
        transactionId,
        method: paymentMethod || "Razorpay / Stripe",
        amount: totalAmount,
      },
      buyer: buyerId,
      shippingAddress: {
        address: shippingAddress?.address || "123 Main St",
        city: shippingAddress?.city || "Tech City",
        postalCode: shippingAddress?.postalCode || "10001",
        phone: shippingAddress?.phone || "555-0199",
        latitude: shippingAddress?.latitude || null,
        longitude: shippingAddress?.longitude || null,
        liveLocation: shippingAddress?.liveLocation || "",
      },
      estimatedDeliveryDate: estDate,
      status: initialStatus,
      trackingTimeline: [
        {
          status: "Order Placed",
          message: "Order placed successfully. Payment confirmed.",
          location: "NovaNest Platform",
          updatedAt: new Date(),
        },
        {
          status: "Processing",
          message: "Order is being packed and prepared at fulfillment facility.",
          location: "Central Warehouse Hub",
          updatedAt: new Date(),
        },
      ],
    }).save();

    // Instantly return 201 Created HTTP response to client (< 30ms response time)
    res.status(201).send({
      success: true,
      message: "Order placed successfully.",
      order,
    });

    // Trigger Email, SMS & WhatsApp notifications in background queue asynchronously
    setImmediate(() => {
      sendOrderNotifications(order._id, "created").catch((err) =>
        console.log("[BACKGROUND NOTIFICATION ERROR]", err)
      );
    });
  } catch (error) {
    console.log("[CREATE ORDER ERROR]", error);
    res.status(500).send({
      success: false,
      error: error.message,
      message: "Error processing checkout order",
    });
  }
};

// Resend Order Notification (Email, SMS, or WhatsApp)
export const resendNotificationController = async (req, res) => {
  try {
    const { orderId, type } = req.body;
    if (!orderId) {
      return res.status(400).send({ success: false, message: "Order ID is required" });
    }

    const {
      sendOrderEmailNotification,
      sendOrderSMSNotification,
      sendOrderWhatsAppNotification,
    } = await import("../helpers/notificationHelper.js");

    const Order = (await import("../models/orderModel.js")).default;
    const order = await Order.findById(orderId)
      .populate("buyer", "name email phone")
      .populate("products.product", "name price");

    if (!order) {
      return res.status(404).send({ success: false, message: "Order not found" });
    }

    const buyer = order.buyer || {};
    const toEmail = buyer.email;
    const toPhone = order.shippingAddress?.phone || buyer.phone;
    const userName = buyer.name;
    const totalAmount = order.payment?.amount || 0;
    const status = order.status || "Processing";
    const products = order.products || [];
    const shippingAddress = order.shippingAddress;

    let notificationResult = {};

    if (type === "email") {
      notificationResult = await sendOrderEmailNotification({
        toEmail,
        userName,
        orderId: order._id.toString(),
        products,
        totalAmount,
        shippingAddress,
        status,
        type: "created",
      });
    } else if (type === "sms") {
      notificationResult = await sendOrderSMSNotification({
        toPhone,
        userName,
        orderId: order._id.toString(),
        totalAmount,
        status,
        type: "created",
      });
    } else if (type === "whatsapp") {
      notificationResult = await sendOrderWhatsAppNotification({
        toPhone,
        userName,
        orderId: order._id.toString(),
        products,
        totalAmount,
        shippingAddress,
        status,
        type: "created",
      });
    }

    res.status(200).send({
      success: true,
      message: `Notification (${type.toUpperCase()}) sent successfully!`,
      result: notificationResult,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error sending notification",
      error: error.message,
    });
  }
};

// Get Products by Category Slug
export const productCategoryController = async (req, res) => {
  try {
    let { slug } = req.params;
    slug = slug.toLowerCase();

    // Map common slug aliases
    if (slug === "fashion" || slug === "fashion-apparel") slug = "mens-fashion";
    if (slug === "footwear" || slug === "footwear-collection") slug = "shoes";

    // Build key search terms for department matching
    const slugClean = slug.replace(/-/g, " ");
    let searchTerms = [slugClean];

    if (slug.includes("electronics")) searchTerms.push("electronics", "gadget", "tech", "mobile", "phone", "headphone", "earbud", "smartwatch");
    if (slug.includes("fashion")) searchTerms.push("fashion", "apparel", "clothing", "men", "women", "kurta", "jacket", "shirt", "pant", "saree", "dress");
    if (slug.includes("shoe") || slug.includes("footwear")) searchTerms.push("shoe", "footwear", "sneaker", "boot", "jutti", "oxford", "slipper", "slide");
    if (slug.includes("slipper") || slug.includes("slide")) searchTerms.push("slipper", "slide", "moccasin", "flip-flop");
    if (slug.includes("home") || slug.includes("kitchen")) searchTerms.push("home", "kitchen", "cookware", "fryer", "flask", "coffee", "bed");
    if (slug.includes("beauty")) searchTerms.push("beauty", "care", "serum", "lipstick", "dryer", "hair");
    if (slug.includes("watches") || slug.includes("jewelry")) searchTerms.push("watch", "jewelry", "necklace", "pendant", "chain");
    if (slug.includes("sports") || slug.includes("fitness")) searchTerms.push("sports", "fitness", "yoga", "dumbbell");

    // Find all matching categories in DB
    const catQuery = searchTerms.map((t) => ({ name: { $regex: t, $options: "i" } }));
    const categoryMatches = await categoryModel.find({
      $or: [{ slug: slug }, ...catQuery],
    });

    const categoryIds = categoryMatches.map((c) => c._id);

    // Find products matching category ObjectIds OR matching name/description terms
    const nameQuery = searchTerms.map((t) => ({ name: { $regex: t, $options: "i" } }));
    const descQuery = searchTerms.map((t) => ({ description: { $regex: t, $options: "i" } }));

    let products = await productModel
      .find({
        $or: [
          { category: { $in: categoryIds } },
          ...nameQuery,
          ...descQuery,
        ],
      })
      .populate("category");

    // Deduplicate by product ID
    const uniqueMap = new Map();
    products.forEach((p) => {
      uniqueMap.set(p._id.toString(), p);
    });
    const uniqueProducts = Array.from(uniqueMap.values());

    const mainCategory = categoryMatches.find((c) => c.slug === slug) || categoryMatches[0] || { name: slugClean, slug };

    res.status(200).send({
      success: true,
      category: mainCategory,
      products: uniqueProducts,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      error: error.message,
      message: "Error while getting products by category",
    });
  }
};




