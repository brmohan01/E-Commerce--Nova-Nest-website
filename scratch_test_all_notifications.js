import dotenv from "dotenv";
dotenv.config();

import {
  sendOrderEmailNotification,
  sendOrderSMSNotification,
  sendOrderWhatsAppNotification,
  formatPhoneNumber,
} from "./helpers/notificationHelper.js";

console.log("Testing All Notifications (Email, Phone SMS, WhatsApp)...");

async function testAll() {
  const sampleOrder = {
    toEmail: "customer@example.com",
    toPhone: "9876543210", // 10-digit raw mobile number
    userName: "B R Mohan",
    orderId: "650000000000000000000099",
    products: [
      { product: { name: "Smartphone 5G" }, quantity: 1, price: 599.99 },
      { product: { name: "Wireless Earbuds" }, quantity: 1, price: 49.99 },
    ],
    totalAmount: 649.98,
    shippingAddress: { address: "456 Market Road", city: "Bangalore", postalCode: "560002" },
    status: "Processing",
    type: "created",
  };

  console.log("Formatted Phone Number:", formatPhoneNumber(sampleOrder.toPhone));

  console.log("\n--- 1. Testing Email Notification ---");
  const emailRes = await sendOrderEmailNotification(sampleOrder);
  console.log("Email Result:", emailRes);

  console.log("\n--- 2. Testing Phone Message (SMS) Notification ---");
  const smsRes = await sendOrderSMSNotification(sampleOrder);
  console.log("SMS Result:", smsRes);

  console.log("\n--- 3. Testing WhatsApp Notification ---");
  const waRes = await sendOrderWhatsAppNotification(sampleOrder);
  console.log("WhatsApp Result:", waRes);
}

testAll();
