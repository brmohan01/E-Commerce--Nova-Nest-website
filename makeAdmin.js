import mongoose from "mongoose";
import dotenv from "dotenv";
import userModel from "./models/userModel.js";

dotenv.config();

const makeAdmin = async () => {
  const email = process.argv[2];
  if (!email) {
    console.log("Usage: node makeAdmin.js <user_email>");
    process.exit(1);
  }

  try {
    const mongoUri = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/ecommerce";
    await mongoose.connect(mongoUri);

    const user = await userModel.findOne({ email });
    if (!user) {
      console.log(`User with email "${email}" not found.`);
      process.exit(1);
    }

    user.role = 1;
    await user.save();
    console.log(`SUCCESS: User "${user.name}" (${user.email}) is now an ADMIN (role: 1).`);
    process.exit(0);
  } catch (error) {
    console.error("Error making user admin:", error);
    process.exit(1);
  }
};

makeAdmin();
