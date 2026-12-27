import { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { StoreProvider, useStore } from "./context/StoreContext";
import Header from "./components/Header";
import CategoryStoriesStrip from "./components/CategoryStoriesStrip";
import HeroSection from "./components/HeroSection";
import OffersAndDealsSection from "./components/OffersAndDealsSection";
import RootCausesSection from "./components/RootCausesSection";
import ComboHighlightSection from "./components/ComboHighlightSection";
import MissionTrustGridSection from "./components/MissionTrustGridSection";
import ShopByConcernSection from "./components/ShopByConcernSection";
import ProductCarouselSection from "./components/ProductCarouselSection";
import QualityPromiseSection from "./components/QualityPromiseSection";
import CuratedShowcaseSection from "./components/CuratedShowcaseSection";
import ComparisonFactorySection from "./components/ComparisonFactorySection";
import ScienceStatsSection from "./components/ScienceStatsSection";
import JourneyTimelineSection from "./components/JourneyTimelineSection";
import ScienceCardsSection from "./components/ScienceCardsSection";
import FaqSection from "./components/FaqSection";
import TrustAppBanner from "./components/TrustAppBanner";
import MarqueeStrip from "./components/MarqueeStrip";
import WhatsAppBot from "./components/WhatsAppBot";
import MobileBottomNav from "./components/MobileBottomNav";
import Footer from "./components/Footer";
import SeoManager from "./components/SeoManager";
import { initAnalytics } from "./utils/analytics";

const Drawers = lazy(() => import("./components/Drawers"));
const ProductDetailPage = lazy(() => import("./components/ProductDetailPage"));
const ShopPage = lazy(() => import("./pages/ShopPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const AccountPage = lazy(() => import("./pages/AccountPage"));
const PolicyPages = lazy(() => import("./pages/PolicyPages"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const JournalPage = lazy(() => import("./pages/JournalPage"));

const POLICY_ROUTES = new Set([
  "/privacy-policy",
  "/refund-policy",
  "/shipping-policy",
  "/terms-of-service",
  "/contact",
]);

function forceWindowTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

// Mounted inside resolved <Suspense> children so even lazy routes reset scroll AFTER async load
function ScrollToTopOnPageReady({ pageKey }) {
  useLayoutEffect(() => {
    forceWindowTop();
    const rafId = requestAnimationFrame(forceWindowTop);
    return () => cancelAnimationFrame(rafId);
  }, [pageKey]);
  return null;
}

function MainContent() {
  const { route, navigate } = useStore();
  const rawPath = route.pathname || "/";
  const path = rawPath === "/" ? "/" : rawPath.replace(/\/+$/, "");
  const searchKey = route.search?.toString() || "";
  const pageKey = `${path}?${searchKey}`;

  useEffect(() => {
    initAnalytics();

    // Prevent browser/viewport pinch-zoom on iOS Safari & Android Chrome while allowing photo zoom inside ProductZoomImage
    const blockGesture = (e) => e.preventDefault();
    const blockPagePinch = (e) => {
      if (e.touches && e.touches.length > 1) {
        e.preventDefault();
      }
    };
    const blockCtrlWheel = (e) => {
      if (e.ctrlKey) e.preventDefault();
    };
    let lastTouchEnd = 0;
    const blockDoubleTapPageZoom = (e) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 280) {
        const interactive = e.target?.closest?.("button, a, input, textarea, select, label");
        if (!interactive) {
          e.preventDefault();
        }
      }
      lastTouchEnd = now;
    };

    document.addEventListener("gesturestart", blockGesture, { passive: false });
    document.addEventListener("gesturechange", blockGesture, { passive: false });
    document.addEventListener("gestureend", blockGesture, { passive: false });
    document.addEventListener("touchmove", blockPagePinch, { passive: false });
    document.addEventListener("touchend", blockDoubleTapPageZoom, { passive: false });
    document.addEventListener("wheel", blockCtrlWheel, { passive: false });

    return () => {
      document.removeEventListener("gesturestart", blockGesture);
      document.removeEventListener("gesturechange", blockGesture);
      document.removeEventListener("gestureend", blockGesture);
      document.removeEventListener("touchmove", blockPagePinch);
      document.removeEventListener("touchend", blockDoubleTapPageZoom);
      document.removeEventListener("wheel", blockCtrlWheel);
    };
  }, []);

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    forceWindowTop();
  }, [pageKey]);

  const renderPage = () => {
    if (path === "/") {
      return (
        <>
          <CategoryStoriesStrip />
          <HeroSection />
          <OffersAndDealsSection />
          <RootCausesSection />
          <ComboHighlightSection />
          <MissionTrustGridSection />
          <ShopByConcernSection />
          <ProductCarouselSection />
          <QualityPromiseSection />
          <CuratedShowcaseSection />
          <ComparisonFactorySection />
          <ScienceStatsSection />
          <JourneyTimelineSection />
          <ScienceCardsSection />
          <FaqSection />
          <TrustAppBanner />
          <MarqueeStrip />
        </>
      );
    }
    if (path.startsWith("/products/")) {
      const slug = path.replace("/products/", "").replace(/\/+$/, "");
      return <ProductDetailPage slug={slug} />;
    }
    if (path.startsWith("/categories/")) {
      const catSlug = path.replace("/categories/", "").replace(/\/+$/, "");
      return <ShopPage categorySlugProp={catSlug} />;
    }
    if (path === "/shop") return <ShopPage />;
    if (path === "/about") return <AboutPage />;
    if (path === "/journal") return <JournalPage />;
    if (path.startsWith("/journal/")) {
      const articleSlug = path.replace("/journal/", "").replace(/\/+$/, "");
      return <JournalPage slug={articleSlug} />;
    }
    if (path === "/checkout") return <CheckoutPage />;
    if (path === "/account") return <AccountPage initialTab="profile" />;
    if (path === "/orders") return <AccountPage initialTab="orders" />;
    if (path === "/wishlist") return <AccountPage initialTab="wishlist" />;
    if (POLICY_ROUTES.has(path)) return <PolicyPages page={path} />;

    return (
      <div className="max-w-[700px] mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-[#1e1f24]">Page Not Found (404)</h1>
        <p className="mt-2 text-sm text-[#62636c]">
          The page you are looking for does not exist or has moved.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate("/");
            }}
            className="inline-flex items-center justify-center h-11 px-5 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold"
          >
            Go Home
          </a>
          <a
            href="/shop"
            onClick={(e) => {
              e.preventDefault();
              navigate("/shop");
            }}
            className="inline-flex items-center justify-center h-11 px-5 rounded-[4px] border border-[#d8d9e0] text-[#1e1f24] text-sm font-semibold"
          >
            Browse Products
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1e1f24] overflow-x-clip">
      <SeoManager />
      <Header />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#62636c]">
              Loading...
            </div>
          }
        >
          <ScrollToTopOnPageReady pageKey={pageKey} />
          {renderPage()}
        </Suspense>
      </main>
      <Footer />
      <WhatsAppBot />
      <MobileBottomNav />
      <Suspense fallback={null}>
        <Drawers />
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <MainContent />
    </StoreProvider>
  );
}
