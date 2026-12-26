import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  validateAddressInput,
  validateLoginInput,
  validateRegisterInput,
} from "../validators/authValidator.js";

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    addresses: user.addresses || [],
    wishlist: user.wishlist || [],
    coinsBalance: Number(user.coinsBalance || 0),
    coinsHistory: user.coinsHistory || [],
  };
}

export const authService = {
  async registerCustomer(body) {
    const { name, email, phone, password } = validateRegisterInput(body);
    const existing = await User.findOne({ email }).select("_id").lean();
    if (existing) {
      throw new AppError("An account with this email already exists", 409, "DUPLICATE_EMAIL");
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, phone, passwordHash });
    const token = signToken({ id: user._id.toString(), email: user.email, role: "CUSTOMER" });
    return { token, user: serializeUser(user) };
  },

  async loginCustomer(body) {
    const { email, password } = validateLoginInput(body);
    const user = await User.findOne({ email });
    if (!user) throw new AppError("Invalid email or password", 401);
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new AppError("Invalid email or password", 401);

    const token = signToken({ id: user._id.toString(), email: user.email, role: "CUSTOMER" });
    return { token, user: serializeUser(user) };
  },

  async getProfile(userId) {
    const user = await User.findById(userId)
      .select("-passwordHash")
      .populate(
        "wishlist",
        "name slug salePrice regularPrice discountPercentage primaryImage sizeQuantity"
      )
      .lean();
    if (!user) throw new AppError("User not found", 404);
    return user;
  },

  async updateProfile(userId, body = {}) {
    const update = {};
    if (typeof body.name === "string" && body.name.trim()) update.name = body.name.trim();
    if (body.phone !== undefined) update.phone = String(body.phone || "").trim();

    const user = await User.findByIdAndUpdate(userId, { $set: update }, { new: true })
      .select("-passwordHash")
      .lean();
    if (!user) throw new AppError("User not found", 404);
    return user;
  },

  async addAddress(userId, body) {
    const address = validateAddressInput(body);
    const user = await User.findById(userId);
    if (!user) throw new AppError("User not found", 404);
    if (user.addresses.length >= 10) {
      throw new AppError("Maximum 10 saved addresses allowed per account", 400);
    }
    if (address.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }
    user.addresses.push(address);
    await user.save();
    return user.addresses;
  },

  async removeAddress(userId, addressId) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $pull: { addresses: { _id: addressId } } },
      { new: true }
    )
      .select("addresses")
      .lean();
    if (!user) throw new AppError("User not found", 404);
    return user.addresses;
  },

  async toggleWishlist(userId, productId) {
    const user = await User.findById(userId);
    if (!user) throw new AppError("User not found", 404);
    const exists = user.wishlist.some((id) => id.toString() === productId);
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
    } else {
      user.wishlist.push(productId);
    }
    await user.save();
    return user.wishlist;
  },
};
