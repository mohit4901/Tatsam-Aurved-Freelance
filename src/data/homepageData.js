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
import purushRatnaBackImg from "../../assets/WhatsApp Image 2026-12-19 at 23.42.10.jpeg";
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
    productId: "liv-pure-ds-syrup",
    productName: "Liv Pure DS Syrup (500 ml)",
    image: livPureImg,
    description:
      "Modern diets, stress, and irregular routines overload your liver—leading to sluggish digestion, low energy, and poor appetite. Tatsam Liv Pure DS Syrup blends classical hepatoprotective herbs to gently detoxify, protect liver cells, and restore natural digestive vitality.",
  },
  {
    id: "gut",
    title: "Gut & Digestion",
    productId: "gastro-syrup",
    productName: "Gastro Syrup (500 ml)",
    image: gastroSyrupImg,
    description:
      "Bloating, gas, acidity, and heaviness after meals indicate an imbalanced digestive fire (Agni). Tatsam Gastro Syrup is formulated with Bhringraj, Haritaki, Pippali, and Sunthi to soothe stomach discomfort, reduce bloating, and promote healthy daily digestion.",
  },
  {
    id: "mens-vitality",
    title: "Strength & Vitality",
    productId: "purush-ratna-avleh",
    productName: "Purush Ratna Avleh (150 gm)",
    image: purushRatnaImg,
    description:
      "Fatigue, general weakness, and depleted stamina affect everyday confidence and performance. Tatsam Purush Ratna Avleh combines Safed Musli, Ashwagandha, Shilajit, Shatavari, and classic Ayurvedic bhasmas to naturally rebuild vigour, strength, and lasting stamina.",
  },
  {
    id: "skin-allergy",
    title: "Skin Allergy Relief",
    productId: "allerzen-syrup",
    productName: "AllerZen Syrup (500 ml)",
    image: allerzenSyrupImg,
    description:
      "Recurring skin itching, rashes, and irritation often start with internal blood impurities and toxin buildup. Tatsam AllerZen Syrup purifies blood from within and calms inflammatory flare-ups for clearer, healthier skin.",
  },
  {
    id: "topical-skin",
    title: "Itching & Rash Care",
    productId: "allerzen-cream",
    productName: "AllerZen Cream (60 gm)",
    image: allerzenCreamImg,
    description:
      "Dry patches, redness, and fungal or allergic skin irritation need fast, gentle external relief without harsh steroids. Tatsam AllerZen Cream soothes irritated skin naturally while supporting healthy skin barrier recovery.",
  },
  {
    id: "womens-care",
    title: "Women's Health",
    productId: "luco-21-syrup",
    productName: "LUCO-21 Syrup, Powder & Tablet",
    image: lucoSyrupImg,
    description:
      "Leucorrhea, hormonal imbalance, and pelvic discomfort impact daily energy in women across life stages. Tatsam LUCO-21 Syrup, Powder, and Tablets offer safe, natural Ayurvedic support to restore balance, relieve discharge, and strengthen women's wellness.",
  },
];

const DEFAULT_EFFICACY_CHARTS = {
  liver: [
    {
      badge: "LIVER DETOXIFICATION",
      title: "Measure of natural liver enzyme balance",
      metricLabel: "Liver Wellness Score",
      seriesLabel: "Liv Pure DS",
      points: [140, 162, 195, 224],
      baseline: [138, 141, 144, 142],
      summary: "38.4% improvement in liver & appetite vitality",
    },
    {
      badge: "DIGESTIVE COMFORT",
      title: "Reduction in post-meal sluggishness",
      metricLabel: "Digestive Comfort Index",
      seriesLabel: "Liv Pure DS",
      points: [120, 156, 188, 218],
      baseline: [120, 126, 130, 129],
      summary: "42.1% boost in daily digestive lightness",
    },
  ],
  gut: [
    {
      badge: "GUT MOTILITY",
      title: "Improvement in digestive comfort",
      metricLabel: "Gut Balance Score",
      seriesLabel: "Gastro Syrup",
      points: [132, 165, 198, 228],
      baseline: [130, 134, 136, 135],
      summary: "44.5% reduction in bloating & gas episodes",
    },
    {
      badge: "APPETITE & AGNI",
      title: "Healthy appetite & nutrient absorption",
      metricLabel: "Absorption Index",
      seriesLabel: "Gastro Syrup",
      points: [125, 154, 184, 212],
      baseline: [125, 128, 131, 130],
      summary: "36.8% improvement in regular appetite",
    },
  ],
  mens: [
    {
      badge: "STAMINA & VIGOUR",
      title: "Sustained physical energy & stamina",
      metricLabel: "Vitality Index",
      seriesLabel: "Purush Ratna",
      points: [138, 168, 202, 236],
      baseline: [136, 139, 142, 140],
      summary: "41.2% improvement in daily stamina & strength",
    },
    {
      badge: "RECOVERY & STRENGTH",
      title: "Reduced fatigue & general weakness",
      metricLabel: "Strength Score",
      seriesLabel: "Purush Ratna",
      points: [128, 158, 190, 220],
      baseline: [128, 132, 134, 133],
      summary: "39.0% improvement in vitality & recovery",
    },
  ],
  skin: [
    {
      badge: "SKIN CALMNESS",
      title: "Reduction in itching, rashes & redness",
      metricLabel: "Skin Relief Index",
      seriesLabel: "AllerZen",
      points: [130, 168, 204, 234],
      baseline: [130, 135, 138, 136],
      summary: "46.2% reduction in skin irritation & itching",
    },
    {
      badge: "BLOOD PURIFICATION",
      title: "Clearer, balanced skin from within",
      metricLabel: "Skin Clarity Score",
      seriesLabel: "AllerZen",
      points: [124, 156, 188, 216],
      baseline: [124, 127, 129, 128],
      summary: "38.9% improvement in clear skin resilience",
    },
  ],
  women: [
    {
      badge: "INTERNAL BALANCE",
      title: "Relief from leucorrhea & discomfort",
      metricLabel: "Comfort Index",
      seriesLabel: "LUCO-21",
      points: [134, 166, 200, 230],
      baseline: [132, 136, 139, 138],
      summary: "43.7% improvement in daily comfort & balance",
    },
    {
      badge: "WOMEN'S VITALITY",
      title: "Sustained monthly energy & strength",
      metricLabel: "Wellness Score",
      seriesLabel: "LUCO-21",
      points: [126, 154, 186, 214],
      baseline: [126, 130, 132, 131],
      summary: "37.5% boost in everyday wellness & energy",
    },
  ],
};

const HERB_SETS = {
  liver: [
    {
      name: "Bhumi Amla",
      role: "Hepatoprotective Herb",
      detail: "Helps protect liver cells from oxidative stress and supports natural liver detoxification.",
      color: "#eef8e6",
    },
    {
      name: "Kalmegh",
      role: "Bitter Detoxifier",
      detail: "Stimulates healthy bile flow and aids sluggish digestion and appetite.",
      color: "#f7f5e6",
    },
    {
      name: "Punarnava",
      role: "Cellular Rejuvenator",
      detail: "Supports liver tissue recovery and reduces internal fluid and toxin buildup.",
      color: "#eaf4f0",
    },
    {
      name: "Amla Extract",
      role: "Antioxidant Support",
      detail: "Rich in natural Vitamin C to nourish liver enzymes and overall immunity.",
      color: "#f3f9e8",
    },
  ],
  gut: [
    {
      name: "Bhringraj & Haritaki",
      role: "Digestive Cleansing",
      detail: "Gently regulates bowel motility and helps relieve gas, heaviness, and bloating.",
      color: "#eef8e6",
    },
    {
      name: "Pippali (Long Pepper)",
      role: "Agni Igniter",
      detail: "Enhances digestive enzyme secretion and improves nutrient bioavailability.",
      color: "#f7f5e6",
    },
    {
      name: "Sunthi (Dry Ginger)",
      role: "Anti-Bloating Root",
      detail: "Soothes gastric discomfort, acidity, and post-meal heaviness naturally.",
      color: "#eaf4f0",
    },
    {
      name: "Amla & Kala Namak",
      role: "Gut Soothing Blend",
      detail: "Balances stomach pH and supports healthy appetite.",
      color: "#f3f9e8",
    },
  ],
  mens: [
    {
      name: "Safed Musli",
      role: "Strength & Stamina",
      detail: "Renowned Vajikarana herb that supports muscle vigour, endurance, and male vitality.",
      color: "#eef8e6",
    },
    {
      name: "Shuddha Shilajit",
      role: "Energy & Recovery",
      detail: "Rich in fulvic acid and trace minerals to restore cellular energy and reduce fatigue.",
      color: "#f7f5e6",
    },
    {
      name: "Ashwagandha & Shatavari",
      role: "Stress Adaptogen",
      detail: "Helps balance cortisol levels while building sustained physical strength.",
      color: "#eaf4f0",
    },
    {
      name: "Gokshura & Kaunch Beej",
      role: "Vitality Tonic",
      detail: "Classical herbs supporting daily stamina, vigour, and reproductive wellness.",
      color: "#f3f9e8",
    },
  ],
  skin: [
    {
      name: "Neem & Manjistha",
      role: "Blood Purifier",
      detail: "Traditional Ayurvedic blood cleansers that address recurring skin flare-ups from within.",
      color: "#eef8e6",
    },
    {
      name: "Khadira & Giloy",
      role: "Anti-Allergic Support",
      detail: "Calms skin hypersensitivity, itching, redness, and seasonal allergic reactions.",
      color: "#f7f5e6",
    },
    {
      name: "Haridra (Turmeric)",
      role: "Soothing Botanical",
      detail: "Helps calm inflamed skin patches and promotes clear, even-toned skin.",
      color: "#eaf4f0",
    },
    {
      name: "Aloe Vera & Karanj",
      role: "Barrier Repair",
      detail: "Hydrates irritated skin deeply without steroids or harsh synthetic chemicals.",
      color: "#f3f9e8",
    },
  ],
  women: [
    {
      name: "Ashoka Bark",
      role: "Women's Wellness Tonic",
      detail: "Classical herb supporting uterine health, monthly comfort, and internal balance.",
      color: "#eef8e6",
    },
    {
      name: "Lodhra & Shatavari",
      role: "Tissue & Hormonal Care",
      detail: "Helps relieve leucorrhea discharge and nourishes reproductive vitality.",
      color: "#f7f5e6",
    },
    {
      name: "Nagkesar & Mochras",
      role: "Balancing Botanicals",
      detail: "Gentle astringent herbs that restore comfort and reduce pelvic heaviness.",
      color: "#eaf4f0",
    },
    {
      name: "Giloy & Amla",
      role: "Daily Immunity",
      detail: "Boosts energy levels and supports overall strength across every stage of womanhood.",
      color: "#f3f9e8",
    },
  ],
};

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
    gallery: [livPureImg],
    badges: [
      "100% Ayurvedic",
      "Liver Detox",
      "Improves Appetite",
      "Clinically Formulated",
      "Safe & Natural",
    ],
    variants: [
      { label: "500 ml", price: 499, mrp: 599, bestDeal: true },
      { label: "Pack of 2 (1 L)", price: 899, mrp: 1198, bestDeal: false },
    ],
    accordions: {
      Benefits:
        "Supports healthy liver function, enhances natural detoxification, protects liver cells from everyday dietary & lifestyle stress, and improves sluggish appetite and digestion.",
      "How to use":
        "Take 10–15 ml twice daily after meals with lukewarm water, or as directed by your Ayurvedic physician. Shake well before use.",
      Recommended:
        "Ideal for individuals experiencing sluggish digestion, low appetite, fatty-liver lifestyle stress, or post-meal heaviness.",
      Description:
        "Tatsam Liv Pure DS Syrup is an Ayurvedic proprietary medicine crafted with Bhumi Amla, Kalmegh, Punarnava, and Amla to deliver pure, natural, and effective daily liver care.",
    },
    efficacyCharts: DEFAULT_EFFICACY_CHARTS.liver,
    ingredients: HERB_SETS.liver,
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
    gallery: [gastroSyrupImg, gastroComboImg],
    badges: [
      "100% Ayurvedic",
      "Reduces Bloating",
      "Supports Gut Health",
      "Improves Appetite",
      "Non-Habit Forming",
    ],
    variants: [
      { label: "500 ml", price: 399, mrp: 499, bestDeal: true },
      { label: "500 ml + 200 ml", price: 575, mrp: 720, bestDeal: false },
    ],
    accordions: {
      Benefits:
        "Helps relieve gas, acidity, bloating, and stomach discomfort. Supports healthy digestion, balances gut flora, and promotes a natural appetite.",
      "How to use":
        "Take 10–15 ml twice a day after meals, or as directed by the physician. Shake bottle well before use.",
      Recommended:
        "Recommended for adults facing frequent acidity, indigestion, bloating after meals, or irregular appetite.",
      Description:
        "Formulated with classical digestive herbs including Bhringraj, Haritaki, Pippali, Sunthi, and Amla, Tatsam Gastro Syrup offers gentle yet fast everyday gut support.",
    },
    efficacyCharts: DEFAULT_EFFICACY_CHARTS.gut,
    ingredients: HERB_SETS.gut,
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
    gallery: [purushRatnaImg, purushRatnaBackImg],
    badges: [
      "Strength & Stamina",
      "Safed Musli + Shilajit",
      "100% Ayurvedic",
      "Lab Tested Herbs",
      "Men's Vitality",
    ],
    variants: [
      { label: "150 gm", price: 699, mrp: 850, bestDeal: true },
      { label: "Pack of 2 (300 gm)", price: 1249, mrp: 1700, bestDeal: false },
    ],
    accordions: {
      Benefits:
        "Helps relieve general weakness, supports natural stamina and physical strength, boosts daily energy, and enhances overall male vitality.",
      "How to use":
        "Take 10 to 15 gm twice a day (preferably with warm milk), or as directed by an Ayurvedic physician.",
      Recommended:
        "Ideal for adult men experiencing fatigue, low energy, work stress exhaustion, or general weakness.",
      Description:
        "Tatsam Purush Ratna Avleh is a rich classical herbal-mineral formulation enriched with Safed Musli, Ashwagandha, Shatavari, Gokshura, Kaunch Beej, and Shuddha Shilajit.",
    },
    efficacyCharts: DEFAULT_EFFICACY_CHARTS.mens,
    ingredients: HERB_SETS.mens,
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
    gallery: [allerzenSyrupImg, allerzenCreamImg],
    badges: [
      "Relieves Itching",
      "Detoxifies Blood",
      "Clear Healthy Skin",
      "Steroid-Free",
      "Men & Women",
    ],
    variants: [
      { label: "500 ml", price: 449, mrp: 550, bestDeal: true },
      { label: "Syrup + Cream Combo", price: 699, mrp: 925, bestDeal: false },
    ],
    accordions: {
      Benefits:
        "Relieves recurring itching and rashes, detoxifies blood and purifies skin from within, and supports clear, glowing, resilient skin.",
      "How to use":
        "Take 10–15 ml twice daily with water after meals, or as directed by the physician.",
      Recommended:
        "Suitable for individuals dealing with skin allergies, urticaria, seasonal rashes, itching, or recurring blemishes.",
      Description:
        "Tatsam AllerZen Syrup works internally with Neem, Manjistha, Khadira, and Giloy to address skin irritation at its root without causing drowsiness.",
    },
    efficacyCharts: DEFAULT_EFFICACY_CHARTS.skin,
    ingredients: HERB_SETS.skin,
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
    gallery: [allerzenCreamImg, allerzenSyrupImg],
    badges: [
      "Steroid-Free",
      "Fast Itch Relief",
      "Soothing Botanicals",
      "Safe & Natural",
      "Men & Women",
    ],
    variants: [
      { label: "60 gm", price: 299, mrp: 375, bestDeal: true },
      { label: "Pack of 2 (120 gm)", price: 549, mrp: 750, bestDeal: false },
    ],
    accordions: {
      Benefits:
        "Provides fast, cooling topical relief from skin itching, redness, ringworm/fungal irritation, and dry allergic patches.",
      "How to use":
        "Clean the affected area gently and apply a thin layer 2–3 times daily, or as directed by the physician.",
      Recommended:
        "Pair with AllerZen Syrup for complete internal + external skin allergy recovery.",
      Description:
        "Tatsam AllerZen Cream combines soothing Ayurvedic botanicals in a non-greasy base to calm sensitive, irritated skin safely.",
    },
    efficacyCharts: DEFAULT_EFFICACY_CHARTS.skin,
    ingredients: HERB_SETS.skin,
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
    gallery: [lucoSyrupImg, lucoComboImg, lucoPowderTabImg],
    badges: [
      "Women's Health",
      "Restores Balance",
      "Relieves Discharge",
      "100% Ayurvedic",
      "Safe & Natural",
    ],
    variants: [
      { label: "500 ml", price: 475, mrp: 599, bestDeal: true },
      { label: "500 ml + 200 ml", price: 625, mrp: 799, bestDeal: false },
    ],
    accordions: {
      Benefits:
        "Provides Ayurvedic care for leucorrhea (lycoria) in women, relieves unwanted discharge, restores internal balance, and supports everyday pelvic comfort.",
      "How to use":
        "Take 10–15 ml twice a day with water after meals, or as directed by the physician.",
      Recommended:
        "Formulated for women across every stage of womanhood seeking natural, hormone-free internal care.",
      Description:
        "Tatsam LUCO-21 Syrup blends Ashoka, Lodhra, Shatavari, and Nagkesar for gentle, reliable support in women's reproductive wellness.",
    },
    efficacyCharts: DEFAULT_EFFICACY_CHARTS.women,
    ingredients: HERB_SETS.women,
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
    gallery: [lucoPowderTabImg, lucoSyrupImg],
    badges: [
      "Dual Care Pack",
      "50 gm + 30 Tabs",
      "Restores Balance",
      "100% Ayurvedic",
      "Travel Friendly",
    ],
    variants: [
      { label: "50 gm + 30 Tab", price: 549, mrp: 699, bestDeal: true },
      { label: "2-Month Combo", price: 999, mrp: 1398, bestDeal: false },
    ],
    accordions: {
      Benefits:
        "Combines fast-absorbing LUCO-21 herbal powder with convenient daily tablets to help relieve leucorrhea and strengthen women's overall health.",
      "How to use":
        "Take 1 tablet twice daily and 1/2 teaspoon powder as advised by your physician.",
      Recommended:
        "Best for women who prefer easy-to-carry tablets and traditional herbal powder together.",
      Description:
        "Tatsam LUCO-21 Powder & Tablet Dual Care Pack delivers consistent Ayurvedic nourishment for every stage of womanhood.",
    },
    efficacyCharts: DEFAULT_EFFICACY_CHARTS.women,
    ingredients: HERB_SETS.women,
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
    gallery: [gastroComboImg, gastroSyrupImg],
    badges: [
      "Family Value Pack",
      "700 ml Total",
      "Reduces Bloating",
      "Gut Health",
      "100% Ayurvedic",
    ],
    variants: [
      { label: "500 ml + 200 ml", price: 575, mrp: 720, bestDeal: true },
    ],
    accordions: {
      Benefits:
        "Complete digestive care pack providing extended relief from bloating, acidity, gas, and sluggish appetite for the whole family.",
      "How to use":
        "10–15 ml twice daily after meals. Keep the 200 ml bottle handy for travel or office.",
      Recommended:
        "Great value pack for families managing regular acidity or digestive sluggishness.",
      Description:
        "Includes Tatsam Gastro Syrup 500 ml home pack plus an extra 200 ml bottle for uninterrupted gut care.",
    },
    efficacyCharts: DEFAULT_EFFICACY_CHARTS.gut,
    ingredients: HERB_SETS.gut,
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
    gallery: [lucoComboImg, lucoSyrupImg],
    badges: [
      "700 ml Complete Pack",
      "Best Value",
      "Restores Balance",
      "100% Ayurvedic",
      "Women's Health",
    ],
    variants: [
      { label: "500 ml + 200 ml", price: 625, mrp: 799, bestDeal: true },
    ],
    accordions: {
      Benefits:
        "Extended 6–8 week women's wellness course designed to restore balance, relieve leucorrhea discharge, and rebuild daily comfort.",
      "How to use":
        "Take 10–15 ml twice daily after meals consistently for at least 60 days.",
      Recommended:
        "Recommended complete course for steady, lasting relief.",
      Description:
        "Tatsam LUCO-21 Complete Care Pack bundles the 500 ml syrup with a convenient 200 ml companion bottle.",
    },
    efficacyCharts: DEFAULT_EFFICACY_CHARTS.women,
    ingredients: HERB_SETS.women,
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
    initials: "RS",
    avatarColor: "#36851b",
    location: "Jaipur, Rajasthan",
    productId: "liv-pure-ds-syrup",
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
    initials: "AV",
    avatarColor: "#2f661b",
    location: "Lucknow, Uttar Pradesh",
    productId: "gastro-syrup",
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
    initials: "VS",
    avatarColor: "#4a7c2c",
    location: "Gurugram, Haryana",
    productId: "purush-ratna-avleh",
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
    initials: "PD",
    avatarColor: "#3b7a57",
    location: "Pune, Maharashtra",
    productId: "allerzen-syrup",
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
    initials: "SP",
    avatarColor: "#5c4b75",
    location: "Ahmedabad, Gujarat",
    productId: "luco-21-syrup",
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
    productId: "liv-pure-ds-syrup",
    image: livPureImg,
  },
  {
    title: "Classical Formulations",
    subtitle: "Time-tested Ayurvedic ratios for targeted relief",
    productId: "gastro-syrup",
    image: gastroSyrupImg,
  },
  {
    title: "Safe & Natural",
    subtitle: "Gentle everyday support without harsh chemicals",
    productId: "allerzen-cream",
    image: allerzenCreamImg,
  },
  {
    title: "Whole-Body Care",
    subtitle: "Liver, gut, skin, men's & women's wellness",
    productId: "purush-ratna-avleh",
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
