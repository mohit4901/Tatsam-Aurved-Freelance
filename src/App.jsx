import { lazy, Suspense } from "react";
import { StoreProvider, useStore } from "./context/StoreContext";
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import RootCausesSection from "./components/RootCausesSection";
import ProductCarouselSection from "./components/ProductCarouselSection";
import ComparisonFactorySection from "./components/ComparisonFactorySection";
import ScienceStatsSection from "./components/ScienceStatsSection";
import JourneyTimelineSection from "./components/JourneyTimelineSection";
import ResultsSection from "./components/ResultsSection";
import ScienceCardsSection from "./components/ScienceCardsSection";
import FaqSection from "./components/FaqSection";
import TrustAppBanner from "./components/TrustAppBanner";
import MarqueeStrip from "./components/MarqueeStrip";
import Footer from "./components/Footer";

const Drawers = lazy(() => import("./components/Drawers"));
const ProductDetailPage = lazy(() => import("./components/ProductDetailPage"));

function MainContent() {
  const { activeProduct } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1e1f24]">
      <Header />
      <main className="flex-1">
        {activeProduct ? (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#62636c]">
                Loading remedy details...
              </div>
            }
          >
            <ProductDetailPage key={activeProduct.id} product={activeProduct} />
          </Suspense>
        ) : (
          <>
            <HeroSection />
            <RootCausesSection />
            <ProductCarouselSection />
            <ComparisonFactorySection />
            <ScienceStatsSection />
            <JourneyTimelineSection />
            <ResultsSection />
            <ScienceCardsSection />
            <FaqSection />
            <TrustAppBanner />
            <MarqueeStrip />
          </>
        )}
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
