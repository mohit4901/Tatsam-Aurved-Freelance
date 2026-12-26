import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Order from "../models/Order.js";
import Shipment from "../models/Shipment.js";
import { AppError } from "../middleware/errorHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const BACKUPS_DIR = path.resolve(__dirname, "../backups/monthly");

const CSV_HEADERS = [
  "Order Number",
  "Date (IST)",
  "Customer Name",
  "Phone",
  "Address",
  "City",
  "State",
  "Pincode",
  "Items",
  "Total Qty",
  "Subtotal (INR)",
  "Shipping (INR)",
  "Coins Redeemed",
  "Coin Discount (INR)",
  "Coins Earned",
  "Total Amount (INR)",
  "Payment Method",
  "Payment Status",
  "Order Status",
  "Razorpay Payment ID",
];

function csvCell(val) {
  const s = val === null || val === undefined ? "" : String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function formatDateIst(date) {
  if (!date) return "";
  try {
    return new Date(date).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return new Date(date).toISOString();
  }
}

function buildOrdersCsv(orders) {
  const rows = [CSV_HEADERS.map(csvCell).join(",")];
  let totalRevenue = 0;

  for (const o of orders) {
    const itemsList = (o.items || [])
      .map((i) => `${i.name} (${i.variantLabel || "std"}) x${i.quantity}`)
      .join(" | ");
    const totalQty = (o.items || []).reduce((s, i) => s + (Number(i.quantity) || 0), 0);
    const addr = [o.shippingAddress?.line1, o.shippingAddress?.line2].filter(Boolean).join(", ");
    if (o.orderStatus !== "CANCELLED") {
      totalRevenue += Number(o.totalAmount || 0);
    }

    rows.push(
      [
        o.orderNumber,
        formatDateIst(o.createdAt),
        o.shippingAddress?.fullName || "",
        o.shippingAddress?.phone || "",
        addr,
        o.shippingAddress?.city || "",
        o.shippingAddress?.state || "",
        o.shippingAddress?.pincode || "",
        itemsList,
        totalQty,
        o.subtotal ?? 0,
        o.shippingCharge ?? 0,
        o.coinsRedeemed ?? 0,
        o.coinDiscountInr ?? 0,
        o.coinsEarned ?? 0,
        o.totalAmount ?? 0,
        o.paymentMethod || "",
        o.paymentStatus || "",
        o.orderStatus || "",
        o.razorpayPaymentId || "",
      ]
        .map(csvCell)
        .join(",")
    );
  }

  // UTF-8 BOM so Excel opens ₹ symbols & UTF-8 text cleanly
  return {
    csv: `\uFEFF${rows.join("\r\n")}\r\n`,
    orderCount: orders.length,
    totalRevenue,
  };
}

function ensureBackupsDir() {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
}

function saveCsvFile(filename, csv) {
  ensureBackupsDir();
  const safeName = path.basename(filename);
  const absPath = path.join(BACKUPS_DIR, safeName);
  fs.writeFileSync(absPath, csv, "utf8");
  const stat = fs.statSync(absPath);
  return { filename: safeName, bytes: stat.size, savedAt: stat.mtime.toISOString() };
}

function getOneYearCutoff(days = 365) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return cutoff;
}

export const backupService = {
  async getSummary() {
    const cutoff = getOneYearCutoff(365);

    const [totalOrders, olderThanOneYear, totalShipments, monthlyAgg] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $lt: cutoff } }),
      Shipment.countDocuments(),
      Order.aggregate([
        {
          $group: {
            _id: {
              year: { $year: { date: "$createdAt", timezone: "Asia/Kolkata" } },
              month: { $month: { date: "$createdAt", timezone: "Asia/Kolkata" } },
            },
            orders: { $sum: 1 },
            revenue: {
              $sum: {
                $cond: [{ $ne: ["$orderStatus", "CANCELLED"] }, "$totalAmount", 0],
              },
            },
          },
        },
        { $sort: { "_id.year": -1, "_id.month": -1 } },
        { $limit: 24 },
      ]),
    ]);

    let savedFiles = [];
    if (fs.existsSync(BACKUPS_DIR)) {
      savedFiles = fs
        .readdirSync(BACKUPS_DIR)
        .filter((f) => f.endsWith(".csv"))
        .map((f) => {
          const st = fs.statSync(path.join(BACKUPS_DIR, f));
          return {
            filename: f,
            bytes: st.size,
            modifiedAt: st.mtime.toISOString(),
          };
        })
        .sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
    }

    return {
      retentionDays: 365,
      cutoffDate: cutoff.toISOString(),
      totalOrders,
      recentOneYearOrders: Math.max(0, totalOrders - olderThanOneYear),
      olderThanOneYear,
      totalShipments,
      months: monthlyAgg.map((m) => ({
        year: m._id.year,
        month: m._id.month,
        key: `${m._id.year}-${String(m._id.month).padStart(2, "0")}`,
        orders: m.orders,
        revenue: m.revenue,
      })),
      savedFiles,
    };
  },

  async exportMonthlyOrdersCsv({ year, month, persist = true }) {
    const y = Number(year);
    const m = Number(month);
    if (!Number.isInteger(y) || y < 2020 || y > 2100 || !Number.isInteger(m) || m < 1 || m > 12) {
      throw new AppError("Valid year and month (1–12) are required", 400);
    }

    // IST month boundaries converted cleanly to UTC
    const mm = String(m).padStart(2, "0");
    const start = new Date(`${y}-${mm}-01T00:00:00+05:30`);
    const nextYear = m === 12 ? y + 1 : y;
    const nextMonth = m === 12 ? "01" : String(m + 1).padStart(2, "0");
    const end = new Date(`${nextYear}-${nextMonth}-01T00:00:00+05:30`);

    const orders = await Order.find({ createdAt: { $gte: start, $lt: end } })
      .sort({ createdAt: 1 })
      .lean();

    const { csv, orderCount, totalRevenue } = buildOrdersCsv(orders);
    const filename = `tatsam-orders-${y}-${mm}.csv`;
    const fileInfo = persist ? saveCsvFile(filename, csv) : null;

    return { filename, csv, orderCount, totalRevenue, fileInfo };
  },

  async exportLastOneYearOrdersCsv({ persist = true } = {}) {
    const cutoff = getOneYearCutoff(365);
    const orders = await Order.find({ createdAt: { $gte: cutoff } })
      .sort({ createdAt: 1 })
      .lean();
    const { csv, orderCount, totalRevenue } = buildOrdersCsv(orders);
    const tag = new Date().toISOString().slice(0, 10);
    const filename = `tatsam-orders-last-1-year-${tag}.csv`;
    const fileInfo = persist ? saveCsvFile(filename, csv) : null;
    return { filename, csv, orderCount, totalRevenue, fileInfo };
  },

  async archiveAndPruneOlderThanOneYear({ days = 365 } = {}) {
    const safeDays = Math.max(365, Math.floor(Number(days) || 365));
    const cutoff = getOneYearCutoff(safeDays);

    const oldOrders = await Order.find({ createdAt: { $lt: cutoff } })
      .sort({ createdAt: 1 })
      .lean();

    if (oldOrders.length === 0) {
      return {
        archivedCount: 0,
        deletedOrders: 0,
        deletedShipments: 0,
        backupFile: null,
        message: "No orders older than 1 year found. Database is already clean.",
      };
    }

    // ALWAYS write and verify backup CSV before deleting any MongoDB record
    const { csv } = buildOrdersCsv(oldOrders);
    const stamp = new Date().toISOString().slice(0, 10);
    const filename = `tatsam-orders-archived-before-${cutoff.toISOString().slice(0, 10)}-run-${stamp}.csv`;
    const saved = saveCsvFile(filename, csv);
    if (!saved || saved.bytes <= 0) {
      throw new AppError("Backup file verification failed; aborting deletion for safety.", 500);
    }

    const oldIds = oldOrders.map((o) => o._id);
    const [delShip, delOrd] = await Promise.all([
      Shipment.deleteMany({ order: { $in: oldIds } }),
      Order.deleteMany({ _id: { $in: oldIds } }),
    ]);

    return {
      archivedCount: oldOrders.length,
      deletedOrders: delOrd.deletedCount || 0,
      deletedShipments: delShip.deletedCount || 0,
      backupFile: saved,
      csv,
      filename,
      message: `Archived ${oldOrders.length} orders to ${saved.filename} and cleaned older than 1 year from MongoDB.`,
    };
  },
};
