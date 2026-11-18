import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";

const required = [
  "PROVISION_ADMIN_EMAIL",
  "PROVISION_ADMIN_PASSWORD",
  "PROVISION_TPO_EMAIL",
  "PROVISION_TPO_PASSWORD",
];

const missing = required.filter((name) => !process.env[name]?.trim());
if (missing.length > 0) {
  console.error(`Missing provisioning variables: ${missing.join(", ")}`);
  process.exit(1);
}

const validatePassword = (name) => {
  const password = process.env[name];
  if (password.length < 12) {
    throw new Error(`${name} must be at least 12 characters`);
  }
  return password;
};

const upsertRole = async ({ email, password, role }) => {
  const passwordHash = await bcrypt.hash(password, 12);
  const update = {
    name: role === "admin" ? "Production Admin" : "Production TPO",
    email: email.toLowerCase(),
    password: passwordHash,
    role,
    status: "approved",
  };

  await User.findOneAndUpdate(
    { email: update.email },
    { $set: update },
    { upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
};

try {
  validatePassword("PROVISION_ADMIN_PASSWORD");
  validatePassword("PROVISION_TPO_PASSWORD");

  await mongoose.connect(process.env.MONGODB_URI);

  await upsertRole({
    email: process.env.PROVISION_ADMIN_EMAIL,
    password: process.env.PROVISION_ADMIN_PASSWORD,
    role: "admin",
  });
  await upsertRole({
    email: process.env.PROVISION_TPO_EMAIL,
    password: process.env.PROVISION_TPO_PASSWORD,
    role: "tpo",
  });

  console.log(
    "Production Admin and TPO accounts provisioned successfully.",
  );
} catch (error) {
  console.error(`Role provisioning failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
