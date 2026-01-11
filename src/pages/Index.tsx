import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { TargetAudience } from "@/components/landing/TargetAudience";
import { Features } from "@/components/landing/Features";
import { AffiliateSection } from "@/components/landing/AffiliateSection";
import { Pricing } from "@/components/landing/Pricing";
import { Footer } from "@/components/landing/Footer";
import { CookieConsent } from "@/components/gdpr/CookieConsent";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <TargetAudience />
      <Features />
      <AffiliateSection />
      <Pricing />
      <Footer />
      <CookieConsent />
    </div>
  );
};

export default Index;
