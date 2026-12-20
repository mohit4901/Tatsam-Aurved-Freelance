# Pending Business, Legal & Catalog Confirmations — Tatsam Ayurved

The items below are intentionally set to `null` or marked as operational placeholders in `src/config/business.config.json` and the product catalog. **Do not publish to production until verified and confirmed by the Tatsam Ayurved business owner and legal counsel.**

---

## 1. Legal & Corporate Identity (`src/config/business.config.json`)
- **`legalBusinessName`**: Full registered entity name (e.g., Private Limited / LLP / Proprietorship — note some bottle labels show *"Amrit Kumbh Ayurved Sansthan, Rewari, Sonipat, HR"* or *"Tatsam Ayurved Sansthan"* as manufacturer; please confirm the exact seller/marketer legal entity).
- **`cin` / `gstin`**: Corporate Identification Number / GST Registration Number.
- **`registeredAddress`**: Official registered office and warehouse/dispatch address.
- **`legalReviewStatus`**: Policies follow the operational structure of the reference website but have **not** been reviewed by legal counsel.

## 2. Customer Support & Grievance Officer
- **`supportEmail`**: Official customer support email (e.g. `support@tatsamayurveda.com` once provisioned).
- **`supportPhone`**: Official customer support phone / WhatsApp number.
- **`grievanceOfficer`**: Name, email, phone, and address of the appointed Grievance Officer (required under Indian Consumer Protection E-Commerce Rules).

## 3. Shipping, Returns & Payment Operations
- **`courierPartners`**: Confirmed domestic courier partners (e.g., Delhivery, Shiprocket, Blue Dart).
- **`standardShippingChargeInr` / `freeShippingThresholdInr`**: Currently set to `₹49` / `₹399` matching reference operational defaults — confirm Tatsam rates.
- **`orderProcessingTime` / `estimatedDeliveryTime`**: Currently set to `1–2 business days` / `3–7 business days` — confirm with fulfillment team.
- **`returnEligibilityWindowDays` / `refundProcessingTimeline`**: Currently set to `7 days` / `5–7 business days` — confirm with operations.
- **Razorpay Live Credentials (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`)**: Must be configured in server `.env` before accepting live online payments.

## 4. Product Catalog & Pricing Confirmation
- **Printed MRPs, Selling Prices & SKUs**: Verify exact MRP, selling price, HSN/GST rate, and initial inventory counts for all **19 seeded products** via the Admin Panel (`/admin`).
- **Purush Ratna Powder (500 g)**: Appears in A+ graphic `ok (69).png` / `ok (88).png` without a standalone studio jar image — confirm whether to add as SKU #20.
