# Tatsam Ayurved – MongoDB Database Design

**Target Database:** MongoDB Atlas (Mongoose ODM v9, single shared connection pool `maxPoolSize: 10`, `serverSelectionTimeoutMS: 5000`, `socketTimeoutMS: 20000`).

---

## 1. Collections & Schema Design

### 1.1 `products` (`Product.js`)
- Stores active/inactive Tatsam Ayurved catalog items (`19` verified SKUs at launch).
- Embedded subdocuments: `variants` (pack sizes), `ingredients`, `specifications`. Because variants/ingredients per SKU stay under ~10 entries, embedding avoids `$lookup` overhead during PDP loads.
- **Indexes:**
  - `slug`: unique (`GET /api/products/:slug`)
  - `sku`: unique (catalog & inventory reconciliation)
  - `{ isActive: 1, categorySlug: 1, isBestseller: -1 }`: category grid + bestseller sort
  - `{ isActive: 1, isBestseller: -1, createdAt: -1 }`: default storefront grid sort
  - `{ isActive: 1, isFeatured: 1 }`: homepage curated sections
  - `{ isActive: 1, salePrice: 1 }` & `{ isActive: 1, discountPercentage: -1 }`: shop sort options
  - `{ createdAt: -1 }`: Admin recent products list
  - Text index `{ name: "text", shortDescription: "text", categoryName: "text" }`: scalable catalog search
- **Query Projection Strategy:**
  - Storefront grid listing (`/api/products`) projects only card fields (`name slug sku categorySlug categoryName shortDescription regularPrice salePrice discountPercentage primaryImage sizeQuantity badges stockQuantity isBestseller isFeatured variants`) via `.lean()`, omitting heavy `fullDescription`, `specifications`, and `ingredients`.
  - Single-product detail (`/api/products/:slug`) fetches full document + 4 lightweight related products.

### 1.2 `categories` (`Category.js`)
- Lightweight taxonomy (`All`, `Liver Care`, `Gut & Digestion`, `Men's Wellness`, `Skin & Allergy Care`, `Women's Health`).
- **Indexes:** `slug` (unique), `{ isActive: 1, displayOrder: 1 }` (covered sorted navigation lookup).

### 1.3 `users` (`User.js`)
- Customer accounts with embedded bounded `addresses` list and `wishlist` ObjectId references.
- **Indexes:** `email` (unique), `phone` (indexed for lookup).
- Never projects `passwordHash` in profile responses (`-passwordHash`).

### 1.4 `orders` (`Order.js`)
- Snapshot of verified line items (`price`, `mrp`, `sku`, `variantLabel`, `image`) computed strictly on backend from DB prices.
- **Indexes:**
  - `orderNumber` (unique)
  - `idempotencyKey` (`{ unique: true, sparse: true }`) – prevents duplicate order creation on double-click or retry
  - `{ user: 1, createdAt: -1 }` – customer "My Orders" timeline
  - `{ orderStatus: 1, createdAt: -1 }` – Admin order filtering & status workflow
  - `{ createdAt: -1 }` – Admin recent orders & dashboard
  - `{ razorpayOrderId: 1 }` (`sparse: true`) – Razorpay webhook reconciliation
- **Allowed Order Status Transitions:**
  - `PLACED` -> `CONFIRMED`, `PACKED`, `CANCELLED`
  - `CONFIRMED` -> `PACKED`, `SHIPPED`, `CANCELLED`
  - `PACKED` -> `SHIPPED`, `OUT_FOR_DELIVERY`, `CANCELLED`
  - `SHIPPED` -> `OUT_FOR_DELIVERY`, `DELIVERED`
  - `OUT_FOR_DELIVERY` -> `DELIVERED`, `SHIPPED`
  - `DELIVERED` / `CANCELLED` -> terminal states (guarded by `validators/orderValidator.js`)

### 1.5 `inventories` (`Inventory.js`)
- One record per SKU/product (`product` unique index, `sku` indexed).
- **Bounded Audit Array:** `history` capped at latest **50** entries both via MongoDB `$push: { $each: [...], $slice: -50 }` on updates and pre-save guard, preventing unbounded BSON document growth.
- **Indexes:** `product` (unique), `sku`, `{ stockQuantity: 1, lowStockThreshold: 1 }` (fast Admin low-stock alerts).

### 1.6 `shipments` (`Shipment.js`)
- One shipment per order tracking dispatch hub & partner milestones.
- **Bounded Tracking Array:** `history` capped at latest **30** events (`$slice: -30`).
- **Indexes:** `order` (unique), `orderNumber`, `{ status: 1, updatedAt: -1 }`, `{ deliveryPartner: 1, updatedAt: -1 }`.

### 1.7 `deliverypartners` (`DeliveryPartner.js`)
- Courier/rider partners managed inside the Admin panel (`totalAssigned`, `totalDelivered`, `servicePincodes`).
- **Indexes:** `code` (unique), `{ isActive: 1, createdAt: -1 }`.

### 1.8 `admins` (`Admin.js`)
- Separated from customer `users` collection for strict RBAC isolation (`ADMIN` / `SUPER_ADMIN`).
- **Indexes:** `email` (unique).

### 1.9 `webhookevents` (`WebhookEvent.js`)
- Dedicated idempotency table for Razorpay webhooks (`eventId` unique, `eventType`, `razorpayOrderId`, `razorpayPaymentId`).
- **TTL Index:** `{ processedAt: 1 }` expires records automatically after **30 days** (`2592000s`), keeping storage flat.

---

## 2. Concurrency & Data Safety Patterns
1. **Atomic Stock Reservation (No Overselling):**
   - For each order line item, `inventoryRepository.decrementStockAtomic()` executes:
     ```js
     Product.findOneAndUpdate(
       { _id: productId, isActive: true, stockQuantity: { $gte: quantity } },
       { $inc: { stockQuantity: -quantity } },
       { new: true }
     )
     ```
   - If any item in a multi-item cart fails stock check (`null` returned), previously decremented lines in the same checkout request are rolled back atomically (`$inc: { stockQuantity: +quantity }`), ensuring zero partial stock leaks even without multi-document MongoDB replica-set transactions.
2. **Idempotent Order Creation & Payment Verification:**
   - Optional `x-idempotency-key` header (or `idempotencyKey` body field) is checked against `Order.findOne({ idempotencyKey, user })` and enforced by a unique sparse index.
   - Razorpay payment capture verifies HMAC-SHA256 via `crypto.timingSafeEqual`; webhook handler checks `WebhookEvent` before updating payment/order state.
