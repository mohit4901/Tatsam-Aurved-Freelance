import { useStore } from "../context/StoreContext";

function SectionBlock({ heading, paragraphs = [], bullets = [] }) {
  return (
    <section className="space-y-2.5">
      <h2 className="text-base md:text-lg font-bold text-[#1e1f24]">{heading}</h2>
      {paragraphs.map((text, idx) => (
        <p key={idx} className="text-sm leading-6 text-[#515151]">
          {text}
        </p>
      ))}
      {bullets.length > 0 && (
        <ul className="list-disc pl-5 space-y-1.5 text-sm leading-6 text-[#515151]">
          {bullets.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function PolicyPages({ page }) {
  const { businessConfig, navigate } = useStore();
  const brand = businessConfig?.brandName || "Tatsam Ayurved";
  const legalName = businessConfig?.legalBusinessName || "TATSUM AYURVEDA";
  const tradeName = businessConfig?.tradeName || "TATSUM AYURVEDA";
  const gstin = businessConfig?.gstin || "06ABAFT4879K1ZN";
  const supportEmail = businessConfig?.supportEmail || "tatsumayurveda@gmail.com";
  const supportPhone = businessConfig?.supportPhone || "+91 98963 00893";
  const website = businessConfig?.website || "www.tatsumayurveda.com";
  const supportHours =
    businessConfig?.supportHours || "Monday to Saturday, 10:00 AM to 6:00 PM IST";
  const registeredAddress =
    businessConfig?.registeredAddress ||
    "Makhija Colony, Near Gupta Colony, Gohana–Israna Road, Panipat, Haryana – 132103";
  const freeThreshold = businessConfig?.shipping?.freeShippingThresholdInr ?? 399;

  const grievanceContactLines = [
    businessConfig?.grievanceOfficer?.name
      ? `${businessConfig.grievanceOfficer.name}, ${businessConfig.grievanceOfficer.designation || "Customer Support"}, ${legalName}`
      : `Head – Customer Support & Grievance Officer, ${legalName}`,
    registeredAddress || null,
    `Email: ${businessConfig?.grievanceOfficer?.email || supportEmail}${
      supportPhone ? ` | Phone: ${supportPhone}` : ""
    } | ${supportHours}`,
    "We acknowledge every complaint within 48 hours and give you a ticket/reference update. We resolve it within one month.",
  ].filter(Boolean);

  const pages = {
    "/privacy-policy": {
      title: "Privacy Policy",
      intro: `This Privacy Policy explains what personal information ${legalName} (“${brand}”, “we”, “us”) collects, why we collect it, who we share it with, and the choices you have when using our website and related services (together, the “Platform”). By using the Platform, you agree to this Privacy Policy.`,
      blocks: [
        {
          heading: "1. Information we collect",
          bullets: [
            "a. Contact and order details. Name, mobile number, email address, shipping and billing address, and details of the products you order.",
            "b. Account login details. Your registered email/account credentials protected with industry-standard password hashing (bcrypt) and signed session tokens. We never store plain-text passwords.",
            "c. Payment details. Online payments are processed by secure third-party payment gateways. We do not collect or store your card number, CVV, UPI PIN or net banking password. We only receive payment status and verified transaction references.",
            "d. Bank account details for exceptional refunds. Online payments are refunded directly back to the original payment source; only where a manual refund fallback is required do we request bank/UPI details solely to complete that transfer.",
            "e. Wellness preference inputs. Optional wellness concern selections or order notes you provide to explore suitable Ayurvedic products. We do not collect hospital medical records or clinical prescriptions.",
            "f. Device and usage information. IP address, device and browser type, pages viewed, and information stored via essential cookies and browser storage for cart and session continuity.",
            "g. Messages you send us. Emails, support messages, and calls exchanged with our customer support team.",
          ],
        },
        {
          heading: "2. How we use your information",
          bullets: [
            "To process, deliver and support your orders, returns and refunds",
            "To personalize category browsing and help you navigate Ayurvedic formulations",
            "To answer your questions and complaints",
            "To send order updates by SMS, WhatsApp, email or account notifications",
            "To send offers and product updates, where you have not opted out",
            "To improve our products and storefront experience",
            "To prevent fraud, duplicate order placement, and misuse",
            "To meet legal, tax and regulatory requirements",
          ],
        },
        {
          heading: "3. Your consent",
          paragraphs: [
            `We collect refund bank details and optional preference information only when you choose to share them for the purposes stated above. You can withdraw your consent at any time by writing to ${supportEmail}. If you withdraw consent, we may not be able to complete a related service such as a bank-transfer refund.`,
          ],
        },
        {
          heading: "4. Marketing messages",
          paragraphs: [
            `You can opt out of promotional communications at any time by clicking “unsubscribe” in an email, replying “STOP” to a message, or writing to ${supportEmail}. We will continue sending transactional updates related to your orders.`,
          ],
        },
        {
          heading: "5. Cookies",
          paragraphs: [
            "We use essential cookies and browser storage to keep your shopping cart and session active, understand site usage, and enhance storefront performance. You may block or clear cookies in your browser settings, though certain checkout and account features require essential storage.",
          ],
        },
        {
          heading: "6. Who we share information with",
          paragraphs: [
            "We share information only with service providers who need it to deliver services for us, and only to the extent required:",
          ],
          bullets: [
            "Website and cloud hosting providers",
            "Payment gateways and checkout verification providers",
            "Courier and domestic logistics partners",
            "Order management and fulfillment systems",
            "Customer support, SMS, WhatsApp and email communication tools",
            "We do not share refund bank account details with advertising platforms and we never sell your personal information. Information may be disclosed if required by law or government authority.",
          ],
        },
        {
          heading: "7. Where your information is stored",
          paragraphs: [
            "Our hosting and database infrastructure providers maintain encrypted storage and transfer controls designed to protect your information against unauthorized access.",
          ],
        },
        {
          heading: "8. How we protect your information",
          paragraphs: [
            "Our website uses encrypted (HTTPS) connections. Access to customer records is strictly role-restricted to authorized personnel required for fulfillment and support. No system is completely immune to risk, and we act promptly if any security concern is identified.",
          ],
        },
        {
          heading: "9. How long we keep your information",
          paragraphs: [
            "We retain personal information only for as long as needed to support your orders, honor statutory tax and accounting rules, and resolve disputes.",
          ],
        },
        {
          heading: "10. Your rights",
          paragraphs: [`Write to ${supportEmail} at any time to request:`],
          bullets: [
            "Access to personal information we hold about your account",
            "Correction of inaccurate or outdated contact details",
            "Deletion of account information, subject to statutory retention obligations",
            "Opting out of promotional communications",
            "We respond to verified privacy requests within one month.",
          ],
        },
        {
          heading: "11. Children",
          paragraphs: [
            "The Platform is intended for adults aged 18 and above. We do not knowingly collect personal information from minors. If we learn that information from someone under 18 has been submitted without guardian consent, we will delete it.",
          ],
        },
        {
          heading: "12. Grievance Officer",
          paragraphs: grievanceContactLines,
        },
        {
          heading: "13. Changes to this policy",
          paragraphs: [
            "We may update this Privacy Policy periodically. Any updated version will be published on this page.",
          ],
        },
      ],
    },

    "/refund-policy": {
      title: "Refund & Return Policy",
      intro: `At ${legalName}, we strive to provide authentic Ayurvedic formulations and ensure customer satisfaction. If you encounter an issue with your order, we offer a structured return, replacement, and refund process as outlined below.`,
      blocks: [
        {
          heading: "Returns, Refunds, Cancellations, and Exchanges — Step-by-Step",
          bullets: [
            `Step 1: Raise a return or replacement request within 7 days from delivery if you received an incorrect or expired product. For a damaged or missing product, raise a request within 2 days from the date of delivery via ${supportEmail} with your order number and unboxing/product images.`,
            "Step 2: Our support team will review your return request within 2 working days.",
            "Step 3: If approved, we will arrange a reverse pickup through our courier partner.",
            "Step 4: If reverse pickup service is unavailable at your pin code, you may self-ship the product via a reliable courier. Verified courier charges will be reimbursed to your preferred UPI or bank wallet.",
            "Step 5: Upon receipt of the returned item, we verify it against the claim and initiate a replacement or refund, subject to stock availability.",
          ],
        },
        {
          heading: "Under What Conditions Can I Return or Replace My Product?",
          bullets: [
            "Wrong product delivered",
            "Expired product received",
            "Damaged product received (physical damage or tampered seal/packaging)",
            "Incomplete order (missing products)",
          ],
        },
        {
          heading: "Under What Conditions Will Return/Replacement Requests Not Be Accepted?",
          bullets: [
            "Opened, used, or altered products",
            "Missing original packaging (outer cartons, labels, batch seals)",
            "Return or replacement request raised after 7 days from delivery",
            "Damaged or missing product reported after 2 days from delivery",
          ],
        },
        {
          heading: "How Are Returns Processed?",
          paragraphs: [
            "Once a return request is approved, our courier partners aim to pick up the item within 5–7 business days. Returned items undergo quality verification before a refund or replacement is issued.",
          ],
        },
        {
          heading: "Can I Cancel My Order?",
          paragraphs: [
            "You can request order cancellation before the shipment transitions to “Packed / Ready to Ship” status from My Orders or by contacting customer support.",
            "We reserve the right to cancel an order if an item becomes out of stock, pricing was displayed inaccurately due to a technical error, the delivery pin code is unserviceable, or fraud is suspected. If a prepaid order is cancelled by us, the full amount is refunded within 7 business days.",
          ],
        },
        {
          heading: "How Will I Receive My Refund?",
          bullets: [
            "Prepaid Online Orders Only: All orders require verified online payment at checkout. Approved refunds are credited back to the original payment method (bank account, credit/debit card, UPI) within 7 business days of cancellation or approval.",
          ],
        },
        {
          heading: "Will Shipping Charges Be Refunded?",
          paragraphs: [
            "If you received a wrong, damaged, expired, or missing product, we refund the full amount paid, including shipping charges.",
          ],
        },
        {
          heading: "How Long Does It Take to Receive a Refund?",
          bullets: [
            "Cancelled orders (prior to dispatch): processed within 7 business days.",
            "Returned items: processed within 14 business days after the returned product passes quality verification.",
          ],
        },
        {
          heading: "Can I Return Part of My Order?",
          paragraphs: [
            "Yes, individual items from a multi-item order can be returned within 7 days of delivery provided they meet all return eligibility conditions.",
          ],
        },
        {
          heading: "Grievance Officer",
          paragraphs: grievanceContactLines,
        },
      ],
    },

    "/shipping-policy": {
      title: "Shipping Policy",
      intro: `At ${legalName}, we are committed to delivering your Ayurvedic orders reliably across India. Please review our shipping timelines, charges, tracking, and delivery guidelines below.`,
      blocks: [
        {
          heading: "Domestic Shipping (Within India)",
          bullets: [
            `Free Shipping: Free shipping on all orders of ₹${freeThreshold} and above within India (₹${
              businessConfig?.shipping?.standardShippingChargeInr ?? 49
            } standard shipping fee on orders below ₹${freeThreshold}).`,
            "Order Processing: Orders are processed and dispatched within 2–3 business days of order confirmation, subject to inventory availability.",
            "Delivery Time: Standard delivery typically arrives within 3–7 business days (up to 15 days from dispatch for remote or extended pin codes), depending on courier connectivity.",
            "Courier Partners: We work with verified domestic logistics and regional delivery partners to ensure safe handling.",
          ],
        },
        {
          heading: "International Shipping",
          bullets: [
            "Availability & Charges: Currently focused on domestic Indian pin codes; international dispatch (where enabled) is calculated separately at checkout.",
            "Customs & Import Duties: Any customs duties or local import taxes levied by a destination country are borne directly by the recipient.",
          ],
        },
        {
          heading: "Order Tracking",
          paragraphs: [
            `Once your order is dispatched, tracking status and assigned delivery partner details are sent to your WhatsApp (and also appear under My Orders). If you do not receive tracking updates within 3 business days of placing your order, please write to ${supportEmail}.`,
          ],
        },
        {
          heading: "Important Delivery Information",
          bullets: [
            "If your order status shows “Delivered” but you have not received the parcel, notify us within 24 hours of the status update. Courier partners generally do not accept Proof of Delivery (POD) disputes after 48 hours.",
            "We are not liable for transit delays caused by natural calamities, weather disruptions, strikes, lockdowns, or force majeure events.",
            "If an order is returned to origin due to an incorrect address, recipient unavailability, or refusal after repeated attempts, reshipping or return logistics charges may be deducted. Shipping charges are never deducted when an error occurred on our part.",
          ],
        },
      ],
    },

    "/terms-of-service": {
      title: "Terms of Service",
      intro: `This website is operated by ${legalName}. Throughout the site, the terms “we”, “us” and “our” refer to ${brand}. By visiting our site and/or purchasing from us, you engage in our “Service” and agree to be bound by the following Terms of Service.`,
      blocks: [
        {
          heading: "SECTION 1 – ONLINE STORE TERMS",
          paragraphs: [
            "By agreeing to these Terms of Service, you represent that you are at least the age of majority in your state or jurisdiction of residence. You may not use our products for any illegal or unauthorized purpose nor violate applicable laws (including copyright and intellectual property laws), nor transmit destructive code or malware.",
          ],
        },
        {
          heading: "SECTION 2 – GENERAL CONDITIONS",
          paragraphs: [
            "We reserve the right to refuse service to anyone for valid operational or security reasons. You agree not to reproduce, duplicate, copy, sell, resell, or exploit any portion of the Service or storefront content without express written permission. Payment credentials are always encrypted via third-party payment gateways.",
          ],
        },
        {
          heading: "SECTION 3 – ACCURACY, COMPLETENESS AND TIMELINESS OF INFORMATION",
          paragraphs: [
            "Product descriptions, ingredient lists, and specifications reflect packaged labeling and general Ayurvedic wellness guidance. Content on this site is for general wellness information and is not a substitute for professional medical diagnosis or emergency care.",
          ],
        },
        {
          heading: "SECTION 4 – MODIFICATIONS TO THE SERVICE AND PRICES",
          paragraphs: [
            "Prices and pack offers for our products are subject to change without prior notice. We reserve the right to modify or discontinue any product or storefront feature at any time without liability.",
          ],
        },
        {
          heading: "SECTION 5 – PRODUCTS OR SERVICES",
          paragraphs: [
            "Products may have limited stock quantities and are subject to return or replacement strictly in accordance with our Refund & Return Policy. Packaging appearance may vary slightly across screen displays.",
          ],
        },
        {
          heading: "SECTION 6 – ACCURACY OF BILLING AND ACCOUNT INFORMATION",
          paragraphs: [
            "We reserve the right to refuse or limit quantities purchased per person, household, or order, including suspected reseller activity. You agree to provide accurate shipping, phone, and account details so orders can be fulfilled and tracked accurately.",
          ],
        },
        {
          heading: "SECTION 7 & 8 – OPTIONAL TOOLS & THIRD-PARTY LINKS",
          paragraphs: [
            "Any third-party integrations (such as payment gateways or logistics tracking portals) are governed by their respective terms and privacy policies. We are not liable for third-party websites outside our domain.",
          ],
        },
        {
          heading: "SECTION 9 & 10 – USER SUBMISSIONS & PERSONAL INFORMATION",
          paragraphs: [
            "Submission of personal information through our storefront is governed strictly by our Privacy Policy. Feedback or inquiries sent to support must not violate third-party rights or contain unlawful or misleading content.",
          ],
        },
        {
          heading: "SECTION 11 – ERRORS, INACCURACIES AND OMISSIONS",
          paragraphs: [
            "Occasionally information in the Service may contain typographical errors or omissions relating to descriptions, pricing, promotions, or stock availability. We reserve the right to correct errors or cancel affected orders before dispatch.",
          ],
        },
        {
          heading: "SECTION 12 – PROHIBITED USES",
          paragraphs: [
            "You are prohibited from using the site for unlawful acts, intellectual property infringement, scraping/crawling, automated abuse, submitting false orders, or attempting to bypass security, authentication, or rate-limit controls.",
          ],
        },
        {
          heading: "SECTION 13 & 14 – DISCLAIMER OF WARRANTIES & INDEMNIFICATION",
          paragraphs: [
            `All products and services are provided on an “as is” and “as available” basis subject to applicable Indian consumer protection laws. To the fullest extent permitted by law, ${legalName} shall not be liable for indirect, incidental, or consequential damages resulting from misuse of products beyond printed dosage instructions.`,
          ],
        },
        {
          heading: "SECTION 15, 16 & 17 – SEVERABILITY, TERMINATION & ENTIRE AGREEMENT",
          paragraphs: [
            "If any provision of these Terms is deemed unenforceable, remaining provisions continue in full force. These Terms together with our store policies constitute the entire agreement between you and us regarding platform use.",
          ],
        },
        {
          heading: "SECTION 18, 19 & 20 – GOVERNING LAW, CHANGES & CONTACT",
          paragraphs: [
            `These Terms of Service shall be governed by and construed in accordance with the laws of India. Questions about the Terms of Service may be sent to ${supportEmail}.`,
          ],
        },
        {
          heading: "Payment Methods",
          paragraphs: [
            "We accept verified online payments via UPI, credit cards, debit cards, net banking, and supported wallets through Razorpay. Delivery is processed exclusively for verified prepaid online orders.",
          ],
        },
        {
          heading: "Grievance Officer",
          paragraphs: grievanceContactLines,
        },
      ],
    },

    "/contact": {
      title: "Contact Information & Grievance Redressal",
      intro: `Reach out to ${brand} for order assistance, product guidance, returns, or grievance redressal.`,
      blocks: [
        {
          heading: "Customer Care",
          bullets: [
            `Legal Name: ${legalName}`,
            `Trade Name: ${tradeName}`,
            gstin ? `GSTIN: ${gstin}` : null,
            businessConfig?.cin ? `CIN: ${businessConfig.cin}` : null,
            registeredAddress ? `Address: ${registeredAddress}` : null,
            `Contact No.: ${supportPhone}`,
            `Email: ${supportEmail}`,
            `Website: ${website}`,
            `Instagram: ${businessConfig?.instagram || "https://www.instagram.com/tatsum_ayurveda_official/"}`,
            `Support Hours: ${supportHours}`,
          ].filter(Boolean),
        },
        {
          heading: "Grievance Officer",
          paragraphs: grievanceContactLines,
        },
        {
          heading: "Accepted Payment Methods",
          paragraphs: [
            "We accept verified online payments via UPI, credit cards, debit cards, net banking, and wallets (prepaid online delivery only). Online transactions are processed securely through Razorpay; we do not store raw card numbers or UPI PINs.",
          ],
        },
      ],
    },
  };

  const current = pages[page] || pages["/contact"];

  return (
    <div className="bg-[#f9f9fb] min-h-[75vh] py-10 md:py-14 px-4 lg:px-14">
      <div className="max-w-[920px] mx-auto bg-white border border-[#e7e8ec] rounded-[8px] p-6 md:p-10 shadow-[0_4px_16px_rgba(30,31,36,0.03)]">
        <div className="pb-5 border-b border-[#efefef]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#36851b]">
            {brand} • Store Policies
          </p>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold text-[#1e1f24]">
            {current.title}
          </h1>
          {current.intro && (
            <p className="mt-3 text-sm leading-6 text-[#515151]">{current.intro}</p>
          )}
        </div>

        {/* Navigation Pills between all 5 policies */}
        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { path: "/privacy-policy", label: "Privacy Policy" },
            { path: "/refund-policy", label: "Refund Policy" },
            { path: "/shipping-policy", label: "Shipping Policy" },
            { path: "/terms-of-service", label: "Terms of Service" },
            { path: "/contact", label: "Contact Information" },
          ].map((p) => (
            <button
              key={p.path}
              type="button"
              onClick={() => navigate(p.path)}
              className={`px-3.5 py-1.5 rounded-[4px] text-xs font-semibold border transition-colors ${
                page === p.path
                  ? "bg-[#1e1f24] text-white border-[#1e1f24]"
                  : "bg-white text-[#62636c] border-[#d8d9e0] hover:border-[#1e1f24]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-7">
          {current.blocks.map((block) => (
            <SectionBlock
              key={block.heading}
              heading={block.heading}
              paragraphs={block.paragraphs}
              bullets={block.bullets}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
