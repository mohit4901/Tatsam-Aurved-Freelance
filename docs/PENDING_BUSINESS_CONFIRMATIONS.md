# Pending Business, Legal & Catalog Confirmations — Tatsam Ayurved

The items below are intentionally set to `null` or marked as operational placeholders in `src/config/business.config.json` and the product catalog. **Do not publish to production until verified and confirmed by the Tatsam Ayurved business owner and legal counsel.**

---

## 1. Legal & Corporate Identity (`client/src/config/business.config.json`, `server/config/business.config.json`)
- **`legalBusinessName`** *(Confirmed)*: `TATSUM AYURVEDA`
- **`tradeName`** *(Confirmed)*: `TATSUM AYURVEDA`
- **`gstin`** *(Confirmed)*: `06ABAFT4879K1ZN`
- **`registeredAddress`** *(Confirmed)*: `Makhija Colony, Near Gupta Colony, Gohana–Israna Road, Panipat, Haryana – 132103`
- **`website`** *(Confirmed)*: `www.tatsumayurveda.com`
- **`cin`**: Corporate Identification Number (optional / N/A if non-company entity).
- **`legalReviewStatus`**: Policies follow the operational structure of the reference website.

## 2. Customer Support & Grievance Officer
- **`supportEmail`** *(Confirmed)*: `tatsumayurveda@gmail.com`
- **`supportPhone`** *(Confirmed)*: `+91 98963 00893`
- **`grievanceOfficer`**: Email (`tatsumayurveda@gmail.com`), phone (`+91 98963 00893`), and Panipat office address configured; update individual officer name if required.

## 3. Shipping, Returns & Payment Operations
- **`courierPartners`**: Confirmed domestic courier partners (e.g., Delhivery, Shiprocket, Blue Dart).
- **`standardShippingChargeInr` / `freeShippingThresholdInr`**: Currently set to `₹49` / `₹399` matching reference operational defaults — confirm Tatsam rates.
- **`orderProcessingTime` / `estimatedDeliveryTime`**: Currently set to `1–2 business days` / `3–7 business days` — confirm with fulfillment team.
- **`returnEligibilityWindowDays` / `refundProcessingTimeline`**: Currently set to `7 days` / `5–7 business days` — confirm with operations.
- **Razorpay Live Credentials (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`)**: Must be configured in server `.env` before accepting live online payments.

## 4. Product Catalog & Pricing Confirmation
- **Printed MRPs, Selling Prices & SKUs**: Verify exact MRP, selling price, HSN/GST rate, and initial inventory counts for all **19 seeded products** via the Admin Panel (`/admin`).
- **Purush Ratna Powder (500 g)**: Appears in A+ graphic `ok (69).png` / `ok (88).png` without a standalone studio jar image — confirm whether to add as SKU #20.
