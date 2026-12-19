import { StoreProvider } from "./context/StoreContext";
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
import Drawers from "./components/Drawers";

export default function App() {
  return (
    <StoreProvider>
      <div className="min-h-screen flex flex-col bg-white text-[#1e1f24]">
        <Header />
        <main className="flex-1">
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
        </main>
        <Footer />
        <Drawers />
      </div>
    </StoreProvider>
  );
}
