import { useEffect } from "react";
import { useStore } from "../context/StoreContext";
import { BRAND_ASSETS } from "../data/homepageData";
import { getJournalBySlug } from "../data/journalData";
import { trackPageView } from "../utils/analytics";

const CANONICAL_ORIGIN = (
  import.meta.env.VITE_PUBLIC_SITE_URL || "https://tatsumayurveda.com"
)
  .trim()
  .replace(/\/+$/, "");

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    document.head.appendChild(el);
  }
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

const STATIC_ROUTE_META = {
  "/about": {
    title: "About Tatsam Ayurved — Authentic Proprietary Ayurvedic Formulations",
    description:
      "Learn about Tatsam Ayurved (Tatsum Ayurveda, Panipat, Haryana) and our proprietary formulations across liver care, digestion, skin relief, heart health, and vitality.",
  },
  "/contact": {
    title: "Contact Us & Grievance Desk — Tatsam Ayurved",
    description:
      "Reach Tatsam Ayurved customer support in Panipat, Haryana by email or phone, and view Grievance Officer details and support hours.",
  },
  "/privacy-policy": {
    title: "Privacy Policy — Tatsam Ayurved",
    description:
      "Read how Tatsam Ayurved collects, handles, secures, and retains customer contact, order, and delivery information.",
  },
  "/refund-policy": {
    title: "Refund & Return Policy — Tatsam Ayurved",
    description:
      "Review Tatsam Ayurved's 7-day return eligibility conditions, replacement guidelines, and refund timelines.",
  },
  "/shipping-policy": {
    title: "Shipping Policy — Tatsam Ayurved",
    description:
      "View domestic shipping charges, ₹399 free shipping threshold, and WhatsApp tracking updates from Tatsam Ayurved.",
  },
  "/terms-of-service": {
    title: "Terms of Service — Tatsam Ayurved",
    description:
      "Read the Terms of Service governing website access, orders, pricing, payments, and legal provisions at Tatsam Ayurved.",
  },
};

const PRIVATE_PATHS = new Set(["/checkout", "/account", "/orders", "/wishlist", "/cart"]);

export default function SeoManager() {
  const { route, products, categories, businessConfig } = useStore();
  const rawPath = route.pathname || "/";
  const path = rawPath === "/" ? "/" : rawPath.replace(/\/+$/, "");

  useEffect(() => {
    let title = "Tatsam Ayurved — Pure Ayurvedic Formulations & Herbal Wellness Store";
    let description =
      "Shop authentic Tatsam Ayurved proprietary remedies for liver care, gut & digestion, skin allergy relief, cardiovascular care, immunity, vitality & women's health.";
    let canonical = `${CANONICAL_ORIGIN}${path === "/" ? "/" : path}`;
    let robots = "index, follow";
    let ogImage = BRAND_ASSETS.heroBanner1;
    let ogType = "website";
    let jsonLd = null;

    if (PRIVATE_PATHS.has(path)) {
      const label = path.replace("/", "").replace(/^\w/, (c) => c.toUpperCase());
      title = `${label} — Tatsam Ayurved`;
      description = `Private customer ${label.toLowerCase()} flow on Tatsam Ayurved.`;
      robots = "noindex, nofollow";
    } else if (path === "/") {
      jsonLd = {
        "@context": "https://schema.org",
        "@type": "OnlineStore",
        name: businessConfig?.brandName || "Tatsam Ayurved",
        alternateName: businessConfig?.legalBusinessName || "TATSUM AYURVEDA",
        url: `${CANONICAL_ORIGIN}/`,
        logo: BRAND_ASSETS.logo,
      };
    } else if (path === "/shop") {
      const cat = route.search?.get("category") || "";
      const hasParams = Boolean(
        route.search?.get("search") ||
          route.search?.get("sort") ||
          route.search?.get("bestseller") ||
          Number(route.search?.get("page")) > 1
      );
      if (cat && cat !== "all") {
        canonical = `${CANONICAL_ORIGIN}/categories/${cat}`;
        robots = "noindex, follow";
      } else {
        robots = hasParams ? "noindex, follow" : "index, follow";
      }
      title = "Shop All Ayurvedic Remedies & Combos — Tatsam Ayurved";
      description =
        "Browse the complete catalog of Tatsam Ayurved proprietary syrups, capsules, churnas, avlehs, herbal teas, creams, and value combos.";
    } else if (path.startsWith("/categories/")) {
      const slug = path.replace("/categories/", "").trim().toLowerCase();
      const cat = categories.find((c) => c.slug === slug);
      if (cat) {
        title = `${cat.name} — Ayurvedic Formulations | Tatsam Ayurved`;
        description =
          cat.description || `Shop authentic ${cat.name} proprietary remedies by Tatsam Ayurved.`;
        ogImage = cat.image || BRAND_ASSETS.heroBanner1;
        jsonLd = {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${cat.name} — Tatsam Ayurved`,
          url: canonical,
          description,
        };
      } else if (categories.length > 0) {
        title = "Category Not Found — Tatsam Ayurved";
        robots = "noindex, nofollow";
      }
    } else if (path.startsWith("/products/")) {
      const slug = path.replace("/products/", "").trim().toLowerCase();
      const prod = products.find((p) => p.slug === slug);
      if (prod) {
        title = prod.seoTitle || `${prod.name} — Tatsam Ayurved`;
        description = prod.seoDescription || prod.shortDescription || description;
        ogImage = prod.primaryImage || ogImage;
        ogType = "product";
        jsonLd = {
          "@context": "https://schema.org",
          "@type": "Product",
          name: prod.name,
          description,
          image: prod.galleryImages?.length ? prod.galleryImages : [prod.primaryImage],
          sku: prod.sku,
          brand: { "@type": "Brand", name: "Tatsam Ayurved" },
          offers: {
            "@type": "Offer",
            url: canonical,
            priceCurrency: "INR",
            price: String(prod.salePrice),
            availability:
              prod.stockQuantity > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        };
      } else if (products.length > 0) {
        title = "Product Not Found — Tatsam Ayurved";
        robots = "noindex, nofollow";
      }
    } else if (path === "/journal") {
      title = "Ayurvedic Wellness Journal & Usage Guides — Tatsam Ayurved";
      description =
        "Educational guides on Ayurvedic liver and digestive routines, gentle skincare, herbal infusions, and formulation storage.";
    } else if (path.startsWith("/journal/")) {
      const slug = path.replace("/journal/", "").trim().toLowerCase();
      const art = getJournalBySlug(slug);
      if (art) {
        title = art.seoTitle;
        description = art.seoDescription;
        ogImage = art.image || ogImage;
        ogType = "article";
      } else {
        title = "Article Not Found — Tatsam Ayurved";
        robots = "noindex, nofollow";
      }
    } else if (STATIC_ROUTE_META[path]) {
      title = STATIC_ROUTE_META[path].title;
      description = STATIC_ROUTE_META[path].description;
    } else {
      title = "Page Not Found (404) — Tatsam Ayurved";
      robots = "noindex, nofollow";
    }

    document.title = title;
    upsertMeta('meta[name="description"]', { name: "description", content: description });
    upsertMeta('meta[name="robots"]', { name: "robots", content: robots });
    upsertMeta('meta[property="og:type"]', { property: "og:type", content: ogType });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: description,
    });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonical });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: ogImage });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
    upsertMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: description,
    });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: ogImage });
    upsertLink("canonical", canonical);

    const existingScript = document.getElementById("tatsam-jsonld-client");
    if (jsonLd) {
      const el = existingScript || document.createElement("script");
      el.id = "tatsam-jsonld-client";
      el.type = "application/ld+json";
      el.textContent = JSON.stringify(jsonLd);
      if (!existingScript) document.head.appendChild(el);
    } else if (existingScript) {
      existingScript.remove();
    }

    trackPageView({ path, title });
  }, [path, route.search, products, categories, businessConfig]);

  return null;
}
