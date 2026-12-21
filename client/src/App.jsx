import { lazy, Suspense, useLayoutEffect } from "react";
import { StoreProvider, useStore } from "./context/StoreContext";
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import RootCausesSection from "./components/RootCausesSection";
import ProductCarouselSection from "./components/ProductCarouselSection";
import ComparisonFactorySection from "./components/ComparisonFactorySection";
import ScienceStatsSection from "./components/ScienceStatsSection";
import JourneyTimelineSection from "./components/JourneyTimelineSection";
import ScienceCardsSection from "./components/ScienceCardsSection";
import FaqSection from "./components/FaqSection";
import TrustAppBanner from "./components/TrustAppBanner";
import MarqueeStrip from "./components/MarqueeStrip";
import Footer from "./components/Footer";

const Drawers = lazy(() => import("./components/Drawers"));
const ProductDetailPage = lazy(() => import("./components/ProductDetailPage"));
const ShopPage = lazy(() => import("./pages/ShopPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const AccountPage = lazy(() => import("./pages/AccountPage"));
const PolicyPages = lazy(() => import("./pages/PolicyPages"));

const POLICY_ROUTES = new Set([
  "/privacy-policy",
  "/refund-policy",
  "/shipping-policy",
  "/terms-of-service",
  "/contact",
]);

function MainContent() {
  const { route } = useStore();
  const path = route.pathname;
  const searchKey = route.search?.toString() || "";

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const scrollToPageTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    scrollToPageTop();
    const rafId = requestAnimationFrame(scrollToPageTop);
    return () => cancelAnimationFrame(rafId);
  }, [path, searchKey]);

  const renderPage = () => {
    if (path.startsWith("/products/")) {
      const slug = path.replace("/products/", "").replace(/\/+$/, "");
      return <ProductDetailPage slug={slug} />;
    }
    if (path === "/shop") return <ShopPage />;
    if (path === "/checkout") return <CheckoutPage />;
    if (path === "/account") return <AccountPage initialTab="profile" />;
    if (path === "/orders") return <AccountPage initialTab="orders" />;
    if (path === "/wishlist") return <AccountPage initialTab="wishlist" />;
    if (POLICY_ROUTES.has(path)) return <PolicyPages page={path} />;

    return (
      <>
        <HeroSection />
        <RootCausesSection />
        <ProductCarouselSection />
        <ComparisonFactorySection />
        <ScienceStatsSection />
        <JourneyTimelineSection />
        <ScienceCardsSection />
        <FaqSection />
        <TrustAppBanner />
        <MarqueeStrip />
      </>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1e1f24]">
      <Header />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#62636c]">
              Loading...
            </div>
          }
        >
          {renderPage()}
        </Suspense>
      </main>
      <Footer />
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
