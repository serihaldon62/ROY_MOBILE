import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { TargetAudience } from "@/components/landing/TargetAudience";
import { Features } from "@/components/landing/Features";
import { FeatureSpotlight } from "@/components/landing/FeatureSpotlight";
import { InteractiveDemo } from "@/components/landing/InteractiveDemo";
import { AffiliateSection } from "@/components/landing/AffiliateSection";
import { Pricing } from "@/components/landing/Pricing";
import { Footer } from "@/components/landing/Footer";
import { CookieConsent } from "@/components/gdpr/CookieConsent";
import { ShoppingReelsButton } from "@/components/landing/ShoppingReelsButton";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <TargetAudience />
      <Features />
      <FeatureSpotlight />
      <InteractiveDemo />
      <AffiliateSection />
      <Pricing />
      <Footer />
      <CookieConsent />
      <ShoppingReelsButton />
    </div>
  );
};

export default Index;
