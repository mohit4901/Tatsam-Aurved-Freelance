import logoImg from "../assets/logo.png";
import heroBannerImg from "../../assets/banner hero.webp";
import purushRatnaImg from "../../assets/WhatsApp Image 2026-12-19 at 23.42.01.jpeg";
import gastroComboImg from "../../assets/WhatsApp Image 2026-12-19 at 23.42.03.jpeg";
import lucoComboImg from "../../assets/WhatsApp Image 2026-12-19 at 23.42.04.jpeg";
import lucoPowderTabImg from "../../assets/WhatsApp Image 2026-12-19 at 23.42.05.jpeg";
import allerzenCreamImg from "../../assets/WhatsApp Image 2026-12-19 at 23.42.06.jpeg";
import livPureImg from "../../assets/WhatsApp Image 2026-12-19 at 23.42.07.jpeg";
import allerzenSyrupImg from "../../assets/WhatsApp Image 2026-12-19 at 23.42.08.jpeg";
import gastroSyrupImg from "../../assets/WhatsApp Image 2026-12-19 at 23.42.09.jpeg";
import lucoSyrupImg from "../../assets/WhatsApp Image 2026-12-19 at 23.42.11.jpeg";

export const ASSETS = {
  logo: logoImg,
  heroDesktop: heroBannerImg,
  heroMobile: heroBannerImg,
};

export const MEGA_MENU_CATEGORIES = [
  { label: "Liver Care", href: "#products-section" },
  { label: "Gut & Digestion", href: "#products-section" },
  { label: "Men's Wellness", href: "#products-section" },
  { label: "Skin & Allergy Care", href: "#products-section" },
  { label: "Women's Health", href: "#products-section" },
];

export const MEGA_MENU_ROOT_CAUSES = [
  { label: "Sluggish Liver & Detoxification", href: "#root-causes" },
  { label: "Acidity, Gas & Bloating", href: "#root-causes" },
  { label: "Low Stamina, Strength & Vitality", href: "#root-causes" },
  { label: "Skin Allergies, Itching & Rashes", href: "#root-causes" },
  { label: "Women's Leucorrhea & Balance", href: "#root-causes" },
  { label: "Poor Appetite & Weak Digestion", href: "#root-causes" },
];

export const ROOT_CAUSES = [
  {
    id: "liver",
    title: "Liver Detox & Care",
    productName: "Liv Pure DS Syrup (500 ml)",
    image: livPureImg,
    description:
      "Modern diets, stress, and irregular routines overload your liver—leading to sluggish digestion, low energy, and poor appetite. Tatsam Liv Pure DS Syrup blends classical hepatoprotective herbs to gently detoxify, protect liver cells, and restore natural digestive vitality.",
  },
  {
    id: "gut",
    title: "Gut & Digestion",
    productName: "Gastro Syrup (500 ml)",
    image: gastroSyrupImg,
    description:
      "Bloating, gas, acidity, and heaviness after meals indicate an imbalanced digestive fire (Agni). Tatsam Gastro Syrup is formulated with Bhringraj, Haritaki, Pippali, and Sunthi to soothe stomach discomfort, reduce bloating, and promote healthy daily digestion.",
  },
  {
    id: "mens-vitality",
    title: "Strength & Vitality",
    productName: "Purush Ratna Avleh (150 gm)",
    image: purushRatnaImg,
    description:
      "Fatigue, general weakness, and depleted stamina affect everyday confidence and performance. Tatsam Purush Ratna Avleh combines Safed Musli, Ashwagandha, Shilajit, Shatavari, and Gold-herbal bhasmas to naturally rebuild vigour, strength, and lasting stamina.",
  },
  {
    id: "skin-allergy",
    title: "Skin Allergy Relief",
    productName: "AllerZen Syrup (500 ml)",
    image: allerzenSyrupImg,
    description:
      "Recurring skin itching, rashes, and irritation often start with internal blood impurities and toxin buildup. Tatsam AllerZen Syrup purifies blood from within and calms inflammatory flare-ups for clearer, healthier skin.",
  },
  {
    id: "topical-skin",
    title: "Itching & Rash Care",
    productName: "AllerZen Cream (60 gm)",
    image: allerzenCreamImg,
    description:
      "Dry patches, redness, and fungal or allergic skin irritation need fast, gentle external relief without harsh steroids. Tatsam AllerZen Cream soothes irritated skin naturally while supporting healthy skin barrier recovery.",
  },
  {
    id: "womens-care",
    title: "Women's Health",
    productName: "LUCO-21 Syrup, Powder & Tablet",
    image: lucoSyrupImg,
    description:
      "Leucorrhea, hormonal imbalance, and pelvic discomfort impact daily energy in women across life stages. Tatsam LUCO-21 Syrup, Powder, and Tablets offer safe, natural Ayurvedic support to restore balance, relieve discharge, and strengthen women's wellness.",
  },
];

export const PRODUCTS = [
  {
    id: "liv-pure-ds-syrup",
    title: "Liv Pure DS Syrup — Complete Liver Care",
    subtitle: "Detox • Protect • Regenerate",
    category: "Liver Care",
    size: "500 ml",
    price: 499,
    mrp: 599,
    discount: "17%",
    reviews: 1240,
    image: livPureImg,
  },
  {
    id: "gastro-syrup",
    title: "Gastro Syrup — Digestive & Gut Health",
    subtitle: "Reduces Bloating & Improves Appetite",
    category: "Gut & Digestion",
    size: "500 ml",
    price: 399,
    mrp: 499,
    discount: "20%",
    reviews: 980,
    image: gastroSyrupImg,
  },
  {
    id: "purush-ratna-avleh",
    title: "Purush Ratna Avleh — Stamina & Vitality",
    subtitle: "Strength • Stamina • Vitality",
    category: "Men's Wellness",
    size: "150 gm",
    price: 699,
    mrp: 850,
    discount: "18%",
    reviews: 1520,
    image: purushRatnaImg,
  },
  {
    id: "allerzen-syrup",
    title: "AllerZen Syrup — Skin Allergy Relief",
    subtitle: "Blood Purifier • Itching & Rashes",
    category: "Skin & Allergy Care",
    size: "500 ml",
    price: 449,
    mrp: 550,
    discount: "18%",
    reviews: 760,
    image: allerzenSyrupImg,
  },
  {
    id: "allerzen-cream",
    title: "AllerZen Cream — Natural Skin Relief",
    subtitle: "Safe • Natural • Effective",
    category: "Skin & Allergy Care",
    size: "60 gm",
    price: 299,
    mrp: 375,
    discount: "20%",
    reviews: 645,
    image: allerzenCreamImg,
  },
  {
    id: "luco-21-syrup",
    title: "LUCO-21 Syrup — Women's Wellness Care",
    subtitle: "Restores Balance • Relieves Discharge",
    category: "Women's Health",
    size: "500 ml",
    price: 475,
    mrp: 599,
    discount: "21%",
    reviews: 890,
    image: lucoSyrupImg,
  },
  {
    id: "luco-21-powder-tablet",
    title: "LUCO-21 Powder & Tablet Combo Pack",
    subtitle: "50 gm Powder + 30 Tablets",
    category: "Women's Health",
    size: "Combo Pack",
    price: 549,
    mrp: 699,
    discount: "21%",
    reviews: 530,
    image: lucoPowderTabImg,
  },
  {
    id: "gastro-syrup-combo",
    title: "Gastro Syrup — Box & Bottle Family Pack",
    subtitle: "500 ml Box + 200 ml Bottle",
    category: "Gut & Digestion",
    size: "500 ml + 200 ml",
    price: 575,
    mrp: 720,
    discount: "20%",
    reviews: 412,
    image: gastroComboImg,
  },
  {
    id: "luco-21-syrup-combo",
    title: "LUCO-21 Syrup — Complete Care Pack",
    subtitle: "500 ml Box + 200 ml Bottle",
    category: "Women's Health",
    size: "500 ml + 200 ml",
    price: 625,
    mrp: 799,
    discount: "22%",
    reviews: 384,
    image: lucoComboImg,
  },
];

export const COMPARISON_ROWS = [
  {
    label: "100% Ayurvedic proprietary formulas",
    tatsam: true,
    others: "Few",
  },
  {
    label: "Classical herbs in effective dosage",
    tatsam: true,
    others: "—",
  },
  {
    label: "Zero harsh steroids or synthetics",
    tatsam: true,
    others: "Few",
  },
  {
    label: "Direct honest pricing",
    tatsam: true,
    others: "—",
  },
  {
    label: "Strict batch quality accountability",
    tatsam: true,
    others: "Few",
  },
];

export const SCIENCE_STATS = [
  {
    target: 100,
    decimals: 0,
    suffix: "%",
    label: "AYURVEDIC PROPRIETARY MEDICINES",
  },
  {
    target: 92.4,
    decimals: 1,
    suffix: "%",
    label: "CUSTOMERS REPORTED DIGESTIVE & SKIN RELIEF",
  },
  {
    target: 0,
    decimals: 0,
    suffix: "%",
    label: "HARMFUL STEROIDS OR PARABENS",
  },
  {
    target: 50,
    decimals: 0,
    suffix: "K+",
    label: "FAMILIES TRUSTING TATSAM AYURVEDA",
  },
];

export const JOURNEY_STEPS = [
  {
    week: "WEEK 1–2",
    title: "Soothing & Cleansing",
    description:
      "Herbal actives begin calming acidity, bloating, and skin irritation while gently supporting liver detoxification.",
  },
  {
    week: "WEEK 3–4",
    title: "Digestive & Skin Balance",
    description:
      "Appetite and bowel regularity improve. Itching, rashes, and discomfort steadily subside with consistent dosage.",
  },
  {
    week: "WEEK 5–8",
    title: "Energy & Vitality",
    description:
      "Nutrient absorption strengthens, stamina builds naturally, and internal hormonal balance feels noticeably steadier.",
  },
  {
    week: "WEEK 9–12",
    title: "Lasting Wellness",
    description:
      "Consistent Ayurvedic care restores systemic balance across liver, gut, skin, and daily vitality.",
  },
];

export const CUSTOMER_STORIES = [
  {
    id: 1,
    name: "Rajesh Sharma",
    location: "Jaipur, Rajasthan",
    productUsed: "Liv Pure DS Syrup",
    productImage: livPureImg,
    quote:
      "I struggled with sluggish digestion and poor appetite for months. Within 3 weeks of taking Tatsam Liv Pure DS Syrup daily, my digestion feels light and my energy levels are much better.",
    goal: "Liver Detox & Digestion",
    duration: "6 Weeks",
  },
  {
    id: 2,
    name: "Amitabh Verma",
    location: "Lucknow, Uttar Pradesh",
    productUsed: "Gastro Syrup",
    productImage: gastroSyrupImg,
    quote:
      "After meals I always felt bloated and acidic. Tatsam Gastro Syrup gave gentle, natural relief without any drowsiness or habit-forming chemicals.",
    goal: "Gut Health & Bloating Relief",
    duration: "4 Weeks",
  },
  {
    id: 3,
    name: "Vikramaditya Singh",
    location: "Gurugram, Haryana",
    productUsed: "Purush Ratna Avleh",
    productImage: purushRatnaImg,
    quote:
      "Work stress left me drained by evening. Purush Ratna Avleh with warm milk has noticeably improved my stamina, strength, and daily vigour.",
    goal: "Strength & Vitality",
    duration: "8 Weeks",
  },
  {
    id: 4,
    name: "Priya Deshmukh",
    location: "Pune, Maharashtra",
    productUsed: "AllerZen Syrup & Cream",
    productImage: allerzenSyrupImg,
    quote:
      "Seasonal skin rashes and itching used to return every month. Using AllerZen Syrup along with AllerZen Cream calmed my skin completely.",
    goal: "Skin Allergy & Rash Relief",
    duration: "5 Weeks",
  },
  {
    id: 5,
    name: "Sunita Patel",
    location: "Ahmedabad, Gujarat",
    productUsed: "LUCO-21 Syrup & Tablets",
    productImage: lucoSyrupImg,
    quote:
      "LUCO-21 brought real comfort and balance in a gentle, Ayurvedic way. I feel far more active and confident throughout the month.",
    goal: "Women's Wellness & Balance",
    duration: "8 Weeks",
  },
];

export const TATSAM_PILLARS = [
  {
    title: "100% Pure Herbs",
    subtitle: "Authentic botanicals sourced & processed cleanly",
    image: livPureImg,
  },
  {
    title: "Classical Formulations",
    subtitle: "Time-tested Ayurvedic ratios for targeted relief",
    image: gastroSyrupImg,
  },
  {
    title: "Safe & Natural",
    subtitle: "Gentle everyday support without harsh chemicals",
    image: allerzenCreamImg,
  },
  {
    title: "Whole-Body Care",
    subtitle: "Liver, gut, skin, men's & women's wellness",
    image: purushRatnaImg,
  },
];

export const FAQS = [
  {
    question: "Q1. What makes Tatsam Ayurveda formulations unique?",
    answer:
      "Tatsam Ayurveda combines classical Ayurvedic herbs with standardized in-house quality standards so every syrup, avleh, tablet, and cream delivers consistent potency—rooted in nature and backed by Ayurveda.",
  },
  {
    question: "Q2. What are Liv Pure DS Syrup and Gastro Syrup used for?",
    answer:
      "Liv Pure DS Syrup (500 ml) supports healthy liver function, natural detoxification, and appetite, while Gastro Syrup (500 ml) aids digestion, helps reduce gas and bloating, and supports daily gut health.",
  },
  {
    question: "Q3. How should Purush Ratna Avleh be taken for best results?",
    answer:
      "Purush Ratna Avleh (150 gm) is recommended at 10 to 15 gm twice daily (preferably with warm milk or as directed by an Ayurvedic physician) to support male strength, stamina, and vitality.",
  },
  {
    question: "Q4. Can AllerZen Syrup and AllerZen Cream be used together?",
    answer:
      "Yes. AllerZen Syrup (500 ml) works internally to purify blood and calm skin allergy triggers, while AllerZen Cream (60 gm) gives soothing external relief from itching, redness, and rashes.",
  },
  {
    question: "Q5. Who should use the LUCO-21 range?",
    answer:
      "The LUCO-21 range (Syrup 500 ml, Powder 50 gm, and 30 Tablets) is formulated specifically for women to support natural relief from leucorrhea, restore internal balance, and improve overall women's health.",
  },
];

export const MARQUEE_ITEMS = [
  "100% Ayurvedic",
  "Rooted in Nature",
  "Safe • Natural • Effective",
  "Backed by Ayurveda",
];

export const FOOTER_CATEGORIES = [
  { label: "Liver Care", href: "#products-section" },
  { label: "Gut & Digestion", href: "#products-section" },
  { label: "Men's Wellness", href: "#products-section" },
  { label: "Skin & Allergy Care", href: "#products-section" },
  { label: "Women's Health", href: "#products-section" },
];

export const FOOTER_QUICK_LINKS = [
  { label: "Health Concerns", href: "#root-causes" },
  { label: "Why Tatsam", href: "#why-tatsam" },
  { label: "Customer Stories", href: "#results-section" },
  { label: "Our Standards", href: "#science-section" },
  { label: "FAQs", href: "#faq-section" },
];

export const FOOTER_LEGAL_LINKS = [
  { label: "Privacy Policy", href: "#top" },
  { label: "Refund Policy", href: "#top" },
  { label: "Shipping Policy", href: "#top" },
  { label: "Terms of Service", href: "#top" },
  { label: "Grievance Officer", href: "#top" },
];
