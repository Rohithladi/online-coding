require("dotenv").config();
const connectDB = require("../config/db");
const seedAdmin = require("./seedAdmin");

const run = async () => {
  await connectDB();
  await seedAdmin();
  process.exit(0);
};

run().catch((error) => {
  console.error("Admin seed failed:", error);
  process.exit(1);
});
