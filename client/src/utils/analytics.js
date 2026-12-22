const GA_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID || "").trim();

let initialized = false;

export function initAnalytics() {
  if (initialized || !GA_ID || typeof window === "undefined") return;
  initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { send_page_view: false });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);
}

function emitEvent(eventName, params = {}) {
  if (!GA_ID || typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", eventName, params);
}

export function trackPageView({ path, title }) {
  emitEvent("page_view", {
    page_path: path,
    page_title: title,
  });
}

export function trackViewItem(product) {
  if (!product) return;
  emitEvent("view_item", {
    currency: "INR",
    value: Number(product.salePrice || 0),
    items: [
      {
        item_id: product.sku || product.slug,
        item_name: product.name,
        item_category: product.categoryName,
        price: Number(product.salePrice || 0),
      },
    ],
  });
}

export function trackViewItemList(listName, products = []) {
  if (!products.length) return;
  emitEvent("view_item_list", {
    item_list_name: listName,
    items: products.slice(0, 12).map((p, idx) => ({
      item_id: p.sku || p.slug,
      item_name: p.name,
      item_category: p.categoryName,
      price: Number(p.salePrice || 0),
      index: idx,
    })),
  });
}

export function trackAddToCart(product, qty = 1, price = null) {
  if (!product) return;
  const unitPrice = Number(price ?? product.salePrice ?? 0);
  emitEvent("add_to_cart", {
    currency: "INR",
    value: unitPrice * qty,
    items: [
      {
        item_id: product.sku || product.slug,
        item_name: product.name,
        item_category: product.categoryName,
        price: unitPrice,
        quantity: qty,
      },
    ],
  });
}

export function trackBeginCheckout(cart = [], totalAmount = 0) {
  if (!cart.length) return;
  emitEvent("begin_checkout", {
    currency: "INR",
    value: Number(totalAmount || 0),
    items: cart.map((i) => ({
      item_id: i.sku || i.slug,
      item_name: i.name,
      item_category: i.categoryName,
      price: Number(i.price || 0),
      quantity: i.quantity || 1,
    })),
  });
}

export function trackPurchase({ orderNumber, totalAmount, shippingCharge = 0, items = [] }) {
  emitEvent("purchase", {
    transaction_id: orderNumber,
    currency: "INR",
    value: Number(totalAmount || 0),
    shipping: Number(shippingCharge || 0),
    items: items.map((i) => ({
      item_id: i.sku || i.slug,
      item_name: i.name,
      price: Number(i.price || 0),
      quantity: i.quantity || 1,
    })),
  });
}
