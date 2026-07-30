import nodemailer from "nodemailer";
import twilio from "twilio";
import Order from "../models/orderModel.js";

/**
 * Format raw phone number into clean E.164 international format
 */
export const formatPhoneNumber = (phone) => {
  if (!phone) return "";
  let cleaned = String(phone).replace(/[^\d+]/g, ""); // Keep digits and +
  if (!cleaned) return "";

  // If user entered a 10-digit number without country code, default to +91 (or append +)
  if (/^\d{10}$/.test(cleaned)) {
    cleaned = "+91" + cleaned;
  } else if (!cleaned.startsWith("+")) {
    cleaned = "+" + cleaned;
  }
  return cleaned;
};

/**
 * Send Order Email Confirmation via Nodemailer
 */
export const sendOrderEmailNotification = async ({
  toEmail,
  userName,
  orderId,
  products,
  totalAmount,
  shippingAddress,
  status,
  type = "created",
}) => {
  try {
    const isConfigured = process.env.SMTP_USER && process.env.SMTP_PASS;

    const itemsHtml = (products || [])
      .map((item) => {
        const prodName = item.product?.name || "Product";
        const qty = item.quantity || 1;
        const price = item.price || 0;
        return `
          <tr>
            <td style="padding: 8px 12px; border-bottom: 1px solid #eee;">${prodName}</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align: center;">${qty}</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align: right;">$${price}</td>
          </tr>
        `;
      })
      .join("");

    const addressStr = shippingAddress
      ? `${shippingAddress.address || ""}, ${shippingAddress.city || ""}, ${shippingAddress.postalCode || ""}`
      : "Standard Shipping";

    const title = type === "created" ? "Order Confirmation" : `Order Status Updated to: ${status}`;
    const subject = `E-Commerce Store - ${title} (#${orderId})`;

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #4f46e5; color: white; padding: 20px; text-align: center;">
          <h2 style="margin: 0; font-size: 24px;">E-Commerce Store</h2>
          <p style="margin: 5px 0 0 0; opacity: 0.9;">${title}</p>
        </div>

        <div style="padding: 24px;">
          <p>Hello <strong>${userName || "Valued Customer"}</strong>,</p>
          <p>${type === "created" ? "Thank you for your purchase! We have received your order." : `Your order status has been updated to: <strong>${status}</strong>.`}</p>

          <div style="background: #f9fafb; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0 0 5px 0;"><strong>Order ID:</strong> #${orderId}</p>
            <p style="margin: 0 0 5px 0;"><strong>Status:</strong> <span style="color: #4f46e5; font-weight: bold;">${status}</span></p>
            <p style="margin: 0;"><strong>Shipping Address:</strong> ${addressStr}</p>
          </div>

          <h3 style="border-bottom: 2px solid #4f46e5; padding-bottom: 6px; margin-top: 24px;">Order Summary</h3>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
            <thead>
              <tr style="background-color: #f3f4f6; text-align: left;">
                <th style="padding: 8px 12px;">Product</th>
                <th style="padding: 8px 12px; text-align: center;">Qty</th>
                <th style="padding: 8px 12px; text-align: right;">Price</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2" style="padding: 12px; text-align: right; font-weight: bold;">Total Amount:</td>
                <td style="padding: 12px; text-align: right; font-weight: bold; color: #10b981; font-size: 16px;">$${totalAmount}</td>
              </tr>
            </tfoot>
          </table>

          <p style="margin-top: 30px; font-size: 13px; color: #6b7280; text-align: center;">
            If you have any questions, reply to this email or contact support.
          </p>
        </div>
      </div>
    `;

    if (!isConfigured) {
      console.log("\n=======================================================");
      console.log(`[EMAIL SIMULATION] (SMTP_USER/PASS not set in .env)`);
      console.log(`To: ${toEmail}`);
      console.log(`Subject: ${subject}`);
      console.log(`Order ID: #${orderId} | Total: $${totalAmount}`);
      console.log("=======================================================\n");
      return { success: true, simulated: true };
    }

    const cleanPass = (process.env.SMTP_PASS || "").replace(/\s+/g, "");

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
      secure: process.env.SMTP_SECURE === "true",
      connectionTimeout: 4000,
      greetingTimeout: 4000,
      socketTimeout: 4000,
      auth: {
        user: process.env.SMTP_USER,
        pass: cleanPass,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_FROM || `"E-Commerce Store" <${process.env.SMTP_USER}>`,
      to: toEmail,
      subject,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL SENT] MessageId: ${info.messageId} to ${toEmail}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("[EMAIL ERROR]", error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send Order SMS (Phone Message Notification) via Twilio
 */
export const sendOrderSMSNotification = async ({
  toPhone,
  userName,
  orderId,
  totalAmount,
  status,
  type = "created",
}) => {
  try {
    const formattedPhone = formatPhoneNumber(toPhone);

    const isConfigured =
      process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_PHONE_NUMBER;

    const message =
      type === "created"
        ? `Hi ${userName || "Customer"}, your order #${orderId} for $${totalAmount} has been placed successfully! Status: ${status}. Thanks for shopping with us!`
        : `Hi ${userName || "Customer"}, your order #${orderId} status has been updated to: ${status}. Thank you!`;

    if (!isConfigured) {
      console.log("\n-------------------------------------------------------");
      console.log(`[SMS PHONE NOTIFICATION SIMULATION] (Twilio credentials not set in .env)`);
      console.log(`To Phone Number: ${formattedPhone || toPhone || "(No phone provided)"}`);
      console.log(`Message Content: ${message}`);
      console.log("-------------------------------------------------------\n");
      return { success: true, simulated: true };
    }

    if (!formattedPhone) {
      console.log("[SMS SKIPPED] No valid mobile phone number provided.");
      return { success: false, reason: "No phone number" };
    }

    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN, { timeout: 4000 });

    const smsResult = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: formattedPhone,
    });

    console.log(`[SMS SENT TO PHONE] SID: ${smsResult.sid} to ${formattedPhone}`);
    return { success: true, sid: smsResult.sid };
  } catch (error) {
    console.error("[SMS ERROR]", error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send Order Confirmation Message to WhatsApp via Twilio WhatsApp API
 */
export const sendOrderWhatsAppNotification = async ({
  toPhone,
  userName,
  orderId,
  products,
  totalAmount,
  shippingAddress,
  status,
  type = "created",
}) => {
  try {
    const formattedPhone = formatPhoneNumber(toPhone);

    const itemsSummary = (products || [])
      .map((item) => `• ${item.product?.name || "Product"} (x${item.quantity || 1}) - $${item.price || 0}`)
      .join("\n");

    const addressStr = shippingAddress
      ? `${shippingAddress.address || ""}, ${shippingAddress.city || ""}`
      : "Standard Shipping";

    const whatsappMessage =
      type === "created"
        ? `🛒 *Order Confirmation - E-Commerce Store*\n\nHello *${userName || "Customer"}*! 👋\nThank you for your order! Here are your order details:\n\n📦 *Order ID:* #${orderId}\n💵 *Total Amount:* $${totalAmount}\n📌 *Status:* ${status}\n\n*Items Ordered:*\n${itemsSummary}\n\n📍 *Shipping Address:* ${addressStr}\n\nThank you for shopping with us! 🛍️`
        : `📦 *Order Update - E-Commerce Store*\n\nHello *${userName || "Customer"}*! 👋\nYour order #${orderId} status has been updated to: *${status}*.\n\nTotal Amount: $${totalAmount}\nThank you! 🛍️`;

    // Direct WhatsApp link for instant messaging / sharing
    const rawNumberDigits = formattedPhone.replace(/\+/g, "");
    const whatsappWebUrl = `https://api.whatsapp.com/send?phone=${rawNumberDigits}&text=${encodeURIComponent(
      whatsappMessage
    )}`;

    const whatsappSender = process.env.TWILIO_WHATSAPP_NUMBER || process.env.TWILIO_PHONE_NUMBER;
    const isConfigured =
      process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      whatsappSender;

    if (!isConfigured) {
      console.log("\n=======================================================");
      console.log(`[WHATSAPP NOTIFICATION SIMULATION]`);
      console.log(`To WhatsApp Phone: ${formattedPhone || "(No phone provided)"}`);
      console.log(`WhatsApp Message Content:\n${whatsappMessage}`);
      console.log(`Direct WhatsApp Chat Link: ${whatsappWebUrl}`);
      console.log("=======================================================\n");
      return { success: true, simulated: true, whatsappWebUrl };
    }

    if (!formattedPhone) {
      console.log("[WHATSAPP SKIPPED] No valid mobile phone number provided.");
      return { success: false, reason: "No phone number" };
    }

    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN, { timeout: 4000 });

    // Twilio WhatsApp requires 'whatsapp:' prefix for both sender and recipient numbers
    const fromWhatsApp = whatsappSender.startsWith("whatsapp:")
      ? whatsappSender
      : `whatsapp:${whatsappSender}`;
    const toWhatsApp = `whatsapp:${formattedPhone}`;

    const waResult = await client.messages.create({
      body: whatsappMessage,
      from: fromWhatsApp,
      to: toWhatsApp,
    });

    console.log(`[WHATSAPP MESSAGE SENT] SID: ${waResult.sid} to ${toWhatsApp}`);
    return { success: true, sid: waResult.sid, whatsappWebUrl };
  } catch (error) {
    console.error("[WHATSAPP ERROR]", error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Main Trigger Function to send Email, SMS (Phone Message), and WhatsApp notifications when order is placed or updated
 */
export const sendOrderNotifications = async (orderId, type = "created") => {
  try {
    const order = await Order.findById(orderId)
      .populate("buyer", "name email phone")
      .populate("products.product", "name price");

    if (!order) {
      console.error(`[NOTIFICATION ERROR] Order not found with ID ${orderId}`);
      return;
    }

    const buyer = order.buyer || {};
    const toEmail = buyer.email;
    const toPhone = order.shippingAddress?.phone || buyer.phone;
    const userName = buyer.name;
    const totalAmount = order.payment?.amount || 0;
    const status = order.status || "Processing";
    const products = order.products || [];
    const shippingAddress = order.shippingAddress;

    // 1. Email Notification
    const emailPromise = toEmail
      ? sendOrderEmailNotification({
          toEmail,
          userName,
          orderId: order._id.toString(),
          products,
          totalAmount,
          shippingAddress,
          status,
          type,
        })
      : Promise.resolve({ success: false, reason: "No email" });

    // 2. Phone Message SMS Notification
    const smsPromise = sendOrderSMSNotification({
      toPhone,
      userName,
      orderId: order._id.toString(),
      totalAmount,
      status,
      type,
    });

    // 3. WhatsApp Message Notification
    const whatsappPromise = sendOrderWhatsAppNotification({
      toPhone,
      userName,
      orderId: order._id.toString(),
      products,
      totalAmount,
      shippingAddress,
      status,
      type,
    });

    // Execute Email, SMS (Phone Message), and WhatsApp concurrently
    const results = await Promise.allSettled([emailPromise, smsPromise, whatsappPromise]);
    return results;
  } catch (error) {
    console.error("[ORDER NOTIFICATION SYSTEM ERROR]", error);
  }
};
