const bcrypt = require("bcryptjs");
const User = require("../models/User");

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const role = process.env.ADMIN_ROLE || "admin";
  const name = process.env.ADMIN_NAME || "Admin";

  if (!email || !password) {
    console.log("Admin seed skipped: ADMIN_EMAIL or ADMIN_PASSWORD is not set");
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const existingAdmin = await User.findOne({ email });

  if (existingAdmin) {
    existingAdmin.name = existingAdmin.name || name;
    existingAdmin.password = hashedPassword;
    existingAdmin.role = role;
    await existingAdmin.save();
    console.log("Admin user updated");
    return;
  }

  await User.create({
    name,
    email,
    password: hashedPassword,
    role
  });

  console.log("Admin user created");
};

module.exports = seedAdmin;
