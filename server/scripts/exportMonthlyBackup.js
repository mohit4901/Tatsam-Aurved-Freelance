import { connectDB, disconnectDB } from "../config/db.js";
import { backupService } from "../services/backupService.js";

const nowIst = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
const year = Number(process.argv[2]) || nowIst.getFullYear();
const month = Number(process.argv[3]) || nowIst.getMonth() + 1;

const ok = await connectDB();
if (!ok) {
  console.error("Failed to connect to MongoDB Atlas");
  process.exit(1);
}

const result = await backupService.exportMonthlyOrdersCsv({ year, month, persist: true });
console.log(
  `Saved ${result.filename} (${result.orderCount} orders, ₹${result.totalRevenue} revenue, ${result.fileInfo?.bytes || 0} bytes)`
);
await disconnectDB();
