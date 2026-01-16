import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { 
  Store, 
  Sparkles, 
  Globe, 
  CreditCard, 
  BarChart3, 
  Video, 
  Users, 
  Wallet,
  MessageSquare,
  Bot,
  Gift,
  Heart,
  MapPin,
  ArrowRight,
  CheckCircle2,
  QrCode,
  Rocket,
  Shield,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";

// Import banner images
import bannerAnalytics from "@/assets/auth/banner-analytics.png";
import bannerPayments from "@/assets/auth/banner-payments.png";
import bannerAffiliate from "@/assets/auth/banner-affiliate.png";
import bannerWhatsapp from "@/assets/auth/banner-whatsapp.png";
import bannerRewards from "@/assets/auth/banner-rewards.png";
import bannerGlobal from "@/assets/auth/banner-global.png";
import bannerFinance from "@/assets/auth/banner-finance.png";
import featureWalletRewards from "@/assets/landing/feature-wallet-rewards.png";

// Import real app screenshots for brochure
import screenshotStoreBuilder from "@/assets/brochure/screenshot-store-builder.png";
import screenshotAIHelper from "@/assets/brochure/screenshot-ai-helper.png";
import screenshotOrders from "@/assets/brochure/screenshot-orders.png";
import screenshotLiveSelling from "@/assets/brochure/screenshot-live-selling.png";
import screenshotReels from "@/assets/brochure/screenshot-reels.png";

export default function MarketingBrochure() {
  return (
    <div className="min-h-screen bg-white print:bg-white">
      <Helmet>
        <title>GrowGlobal - Marketing Brochure | AI-Powered Ecommerce Platform</title>
        <meta name="description" content="Discover GrowGlobal - The AI-powered ecommerce platform from Finland helping businesses grow globally." />
      </Helmet>

      {/* Print styles */}
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 0.5in;
          }
          .page-break {
            page-break-before: always;
          }
          .no-print {
            display: none !important;
          }
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* Print/Download Button - No print */}
      <div className="no-print fixed top-4 right-4 z-50 flex gap-2">
        <Button onClick={() => window.print()} className="bg-primary hover:bg-primary/90">
          Download PDF / Print
        </Button>
        <Link to="/">
          <Button variant="outline">Back to Home</Button>
        </Link>
      </div>

      {/* Cover Page */}
      <section className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-br from-emerald-50 via-white to-teal-50 print:from-emerald-50 print:via-white print:to-teal-50">
        <div className="text-center max-w-4xl mx-auto">
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Store className="w-9 h-9 text-white" />
            </div>
            <span className="text-4xl font-bold">
              <span className="text-gray-900">Grow</span>
              <span className="text-emerald-600">Global</span>
            </span>
          </div>

          {/* Tagline */}
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Open Your Own Store,<br />
            <span className="text-emerald-600">Assisted by AI</span>
          </h1>

          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            The future of ecommerce is here. Build, launch, and grow your online store 
            with AI-powered tools that handle everything from product descriptions to customer support.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mb-12">
            <div className="text-center">
              <div className="text-4xl font-bold text-emerald-600">10K+</div>
              <div className="text-gray-500">Stores Launched</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-emerald-600">€2M+</div>
              <div className="text-gray-500">Processed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-emerald-600">99%</div>
              <div className="text-gray-500">Uptime</div>
            </div>
          </div>

          {/* Origin Badge */}
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur px-6 py-3 rounded-full border border-emerald-200 shadow-sm">
            <span className="text-2xl">🇫🇮</span>
            <span className="text-gray-700 font-medium">Born in Savonlinna, Finland</span>
            <span className="text-2xl">🇮🇳</span>
            <span className="text-gray-700 font-medium">Indo-Finnish Ties</span>
          </div>
        </div>
      </section>

      {/* Our Story Page */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Heart className="w-4 h-4" />
              Our Story
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              One World, One Family
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We believe in a world where every business can thrive, regardless of size or location.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                From Savonlinna to the World
              </h3>
              <p className="text-gray-600 mb-4">
                GrowGlobal was born in the beautiful lakeside city of Savonlinna, Finland — 
                a place known for its stunning nature and innovative spirit. Our founding team 
                brings together the best of Finnish technology excellence and Indian entrepreneurial energy.
              </p>
              <p className="text-gray-600 mb-4">
                We saw too many small businesses struggling and going bankrupt, not because 
                they lacked great products, but because they lacked the tools and technology 
                that big corporations take for granted.
              </p>
              <p className="text-gray-600">
                That's why we built GrowGlobal — to democratize ecommerce with AI, making 
                enterprise-grade tools accessible to everyone.
              </p>
            </div>

            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl p-8">
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Headquarters</h4>
                    <p className="text-gray-600">GGS Finland Oy, Savonlinna, Finland</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center shrink-0">
                    <Globe className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Our Roots</h4>
                    <p className="text-gray-600">Indo-Finnish collaboration bringing Eastern innovation and Nordic excellence together</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center shrink-0">
                    <Heart className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Our Mission</h4>
                    <p className="text-gray-600">Prevent businesses from going bankrupt by empowering them with AI-driven tools</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision Page */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-gradient-to-br from-emerald-600 to-teal-700 text-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Our Mission & Vision</h2>
            <p className="text-xl text-emerald-100">Building a better world, one store at a time</p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="bg-white/10 backdrop-blur rounded-3xl p-8">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                <Rocket className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Mission</h3>
              <p className="text-emerald-100 text-lg leading-relaxed">
                To democratize ecommerce by providing AI-powered tools that help every business 
                — from solo entrepreneurs to growing teams — succeed in the digital economy. 
                We're here to prevent businesses from going bankrupt by giving them the same 
                technological advantages that big corporations have.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-3xl p-8">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Vision</h3>
              <p className="text-emerald-100 text-lg leading-relaxed">
                A world where geographical boundaries don't limit business potential. 
                We envision "One World, One Family" — a global marketplace where every 
                entrepreneur has equal opportunity to reach customers anywhere, supported 
                by AI that understands their unique needs.
              </p>
            </div>
          </div>

          <div className="mt-16 text-center">
            <h3 className="text-2xl font-bold mb-8">Our Core Values</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { icon: Heart, label: "Empathy First" },
                { icon: Zap, label: "Innovation" },
                { icon: Shield, label: "Trust & Security" },
                { icon: Users, label: "Community" },
              ].map((value, i) => (
                <div key={i} className="bg-white/10 rounded-xl p-4 text-center">
                  <value.icon className="w-8 h-8 mx-auto mb-2" />
                  <span className="font-medium">{value.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AI Store Builder Feature */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              Core Feature
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              AI-Powered Store Builder
            </h2>
            <p className="text-xl text-gray-600">
              Launch your store in minutes, not months
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <img 
                src={screenshotStoreBuilder} 
                alt="AI Store Builder - Real App Screenshot" 
                className="rounded-2xl shadow-2xl border border-gray-200"
              />
            </div>
            <div className="space-y-6">
              {[
                "AI generates your store description, tagline, and branding",
                "Automatic product description generation",
                "Smart category suggestions based on your niche",
                "SEO-optimized content out of the box",
                "One-click store publishing"
              ].map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-lg">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AI Business Helper Feature */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-gradient-to-br from-gray-50 to-emerald-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Bot className="w-4 h-4" />
              AI Assistant
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              AI Business Helper
            </h2>
            <p className="text-xl text-gray-600">
              Your 24/7 business consultant powered by AI
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="order-2 md:order-1 space-y-6">
              {[
                "Get instant business advice and strategies",
                "Generate marketing copy and social media content",
                "Analyze your sales data and get actionable insights",
                "Create product descriptions in seconds",
                "Answer customer FAQs automatically"
              ].map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-lg">{feature}</span>
                </div>
              ))}
            </div>
            <div className="order-1 md:order-2">
              <img 
                src={screenshotAIHelper} 
                alt="AI Business Helper - Real App Screenshot" 
                className="rounded-2xl shadow-2xl border border-gray-200"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Analytics & Insights Feature */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Powerful Analytics Dashboard
            </h2>
            <p className="text-xl text-gray-600">
              Make data-driven decisions with real-time insights
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <img 
                src={bannerAnalytics} 
                alt="Analytics Dashboard" 
                className="rounded-2xl shadow-2xl border border-gray-200"
              />
            </div>
            <div className="space-y-6">
              {[
                "Real-time sales and revenue tracking",
                "Customer behavior analytics",
                "Product performance insights",
                "Traffic source analysis",
                "Automated weekly/monthly reports"
              ].map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-lg">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Global Payments Feature */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-gradient-to-br from-gray-50 to-emerald-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <CreditCard className="w-4 h-4" />
              Payments
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Global Payment Solutions
            </h2>
            <p className="text-xl text-gray-600">
              Accept payments from customers worldwide
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="order-2 md:order-1 space-y-6">
              {[
                "Stripe integration for global card payments",
                "Razorpay support for Indian market",
                "Multiple currency support",
                "Cash on Delivery (COD) option",
                "Secure PCI-compliant transactions"
              ].map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-lg">{feature}</span>
                </div>
              ))}
            </div>
            <div className="order-1 md:order-2">
              <img 
                src={bannerPayments} 
                alt="Global Payments" 
                className="rounded-2xl shadow-2xl border border-gray-200"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Order Management Feature */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Store className="w-4 h-4" />
              Operations
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Smart Order Management
            </h2>
            <p className="text-xl text-gray-600">
              Streamline your entire order fulfillment process
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <img 
                src={screenshotOrders} 
                alt="Smart Order Management - Real App Screenshot" 
                className="rounded-2xl shadow-2xl border border-gray-200"
              />
            </div>
            <div className="space-y-6">
              {[
                "Real-time order notifications",
                "Automated invoice generation",
                "Multiple delivery partner integrations",
                "Order tracking for customers",
                "Bulk order processing"
              ].map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-lg">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Live Selling Feature */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-gradient-to-br from-gray-50 to-emerald-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Video className="w-4 h-4" />
              Live Commerce
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Live Selling
            </h2>
            <p className="text-xl text-gray-600">
              Engage customers with interactive live video commerce
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="order-2 md:order-1 space-y-6">
              {[
                "Go live directly from your dashboard",
                "Real-time chat with viewers",
                "Showcase products during live streams",
                "Viewer engagement metrics",
                "AI moderation for content safety"
              ].map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-lg">{feature}</span>
                </div>
              ))}
            </div>
            <div className="order-1 md:order-2">
              <img 
                src={screenshotLiveSelling} 
                alt="Live Selling - Real App Screenshot" 
                className="rounded-2xl shadow-2xl border border-gray-200"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Shopping Reels Feature */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Video className="w-4 h-4" />
              Video Commerce
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Shopping Reels
            </h2>
            <p className="text-xl text-gray-600">
              TikTok-style short videos to showcase your products
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="flex justify-center">
              <img 
                src={screenshotReels} 
                alt="Shopping Reels - Real App Screenshot" 
                className="rounded-2xl shadow-2xl border border-gray-200 max-h-[500px] w-auto"
              />
            </div>
            <div className="space-y-6">
              {[
                "Create short engaging product videos",
                "Vertical video format for mobile users",
                "Product tagging and direct purchasing",
                "Swipe-through feed experience",
                "AI-powered content moderation"
              ].map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-lg">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Affiliate Program Feature */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Users className="w-4 h-4" />
              Growth
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Built-in Affiliate Program
            </h2>
            <p className="text-xl text-gray-600">
              Turn your customers into brand ambassadors
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <img 
                src={bannerAffiliate} 
                alt="Affiliate Program" 
                className="rounded-2xl shadow-2xl border border-gray-200"
              />
            </div>
            <div className="space-y-6">
              {[
                "Easy affiliate link generation",
                "Automated commission tracking",
                "Real-time performance dashboard",
                "Customizable commission rates",
                "Automated payouts"
              ].map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-lg">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WhatsApp Integration Feature */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-gradient-to-br from-gray-50 to-emerald-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <MessageSquare className="w-4 h-4" />
              Communication
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              WhatsApp Integration
            </h2>
            <p className="text-xl text-gray-600">
              Connect with customers on their favorite messaging app
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="order-2 md:order-1 space-y-6">
              {[
                "Order notifications via WhatsApp",
                "Customer support integration",
                "Automated order updates",
                "WhatsApp catalog sharing",
                "Community building tools"
              ].map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-lg">{feature}</span>
                </div>
              ))}
            </div>
            <div className="order-1 md:order-2">
              <img 
                src={bannerWhatsapp} 
                alt="WhatsApp Integration" 
                className="rounded-2xl shadow-2xl border border-gray-200"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Wallet & Rewards Feature */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
              <Wallet className="w-4 h-4" />
              Rewards
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Digital Wallet & Loyalty Program
            </h2>
            <p className="text-xl text-gray-600">
              Reward your customers and drive repeat purchases
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <img 
                src={featureWalletRewards} 
                alt="Wallet & Rewards" 
                className="rounded-2xl shadow-2xl border border-gray-200"
              />
            </div>
            <div className="space-y-6">
              {[
                "Built-in digital wallet for sellers",
                "GLL Points loyalty system",
                "AI credits for premium features",
                "Easy withdrawal to bank account",
                "Transaction history & reports"
              ].map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-lg">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* More Features Overview */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-gradient-to-br from-emerald-50 to-teal-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              And So Much More...
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need to run a successful online business
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Globe, title: "Multi-language Support", desc: "Reach customers in their language" },
              { icon: CreditCard, title: "Multiple Currencies", desc: "Accept payments in any currency" },
              { icon: Store, title: "Custom Domains", desc: "Use your own domain name" },
              { icon: BarChart3, title: "SEO Tools", desc: "Rank higher in search results" },
              { icon: Users, title: "Customer Management", desc: "CRM for your customers" },
              { icon: Shield, title: "Secure & Compliant", desc: "GDPR & PCI compliant" },
              { icon: Zap, title: "Fast Performance", desc: "Lightning-fast page loads" },
              { icon: MessageSquare, title: "Lead Generation", desc: "AI-powered lead finder" },
              { icon: Gift, title: "Promotions", desc: "Discounts & coupon codes" },
            ].map((feature, i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <feature.icon className="w-10 h-10 text-emerald-500 mb-4" />
                <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Overview */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-gray-600">
              Start for free, upgrade when you're ready
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Free Plan */}
            <div className="bg-gray-50 rounded-2xl p-8 border border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Starter</h3>
              <div className="text-4xl font-bold text-gray-900 mb-4">
                €0<span className="text-lg font-normal text-gray-500">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {["Up to 10 products", "Basic analytics", "Standard support", "GrowGlobal subdomain"].map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-gray-600">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Pro Plan */}
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-8 text-white transform scale-105 shadow-xl">
              <div className="bg-white/20 inline-block px-3 py-1 rounded-full text-sm mb-4">Most Popular</div>
              <h3 className="text-2xl font-bold mb-2">Growth</h3>
              <div className="text-4xl font-bold mb-4">
                €29<span className="text-lg font-normal opacity-80">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {["Unlimited products", "Advanced analytics", "Priority support", "Custom domain", "AI features"].map((f, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Enterprise Plan */}
            <div className="bg-gray-50 rounded-2xl p-8 border border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Enterprise</h3>
              <div className="text-4xl font-bold text-gray-900 mb-4">
                Custom
              </div>
              <ul className="space-y-3 mb-8">
                {["Everything in Growth", "Dedicated support", "Custom integrations", "SLA guarantee", "White-label option"].map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-gray-600">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Free Store Giveaway CTA */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Gift className="w-4 h-4" />
            Limited Time Offer
          </div>

          <h2 className="text-5xl font-bold mb-6">
            Get Your FREE<br />AI-Powered Store!
          </h2>

          <p className="text-xl text-emerald-100 mb-8 max-w-2xl mx-auto">
            We're giving away fully-built ecommerce stores to European businesses. 
            Share our message on social media and enter to win!
          </p>

          <div className="bg-white/10 backdrop-blur rounded-3xl p-8 mb-8">
            <h3 className="text-2xl font-bold mb-6">What You'll Get:</h3>
            <div className="grid md:grid-cols-2 gap-4 text-left">
              {[
                "Complete AI-powered online store",
                "Custom domain setup",
                "AI product descriptions",
                "Payment gateway integration",
                "3 months of Growth plan features",
                "Personal onboarding call",
                "Marketing starter kit",
                "Priority support access"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center gap-6">
            <div className="bg-white rounded-xl p-4 inline-block">
              <QrCode className="w-32 h-32 text-emerald-600" />
            </div>
            <p className="text-emerald-200">Scan to enter the giveaway</p>
            <div className="text-2xl font-bold">
              growglobal.cloud/free-store
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Final CTA */}
      <section className="page-break min-h-screen p-8 md:p-16 bg-white flex flex-col items-center justify-center">
        <div className="max-w-3xl mx-auto text-center">
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Store className="w-11 h-11 text-white" />
            </div>
          </div>

          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Ready to Grow Global?
          </h2>

          <p className="text-xl text-gray-600 mb-12">
            Join thousands of entrepreneurs who have already launched their online stores with GrowGlobal.
          </p>

          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl p-8 mb-12">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Get in Touch</h3>
            <div className="grid md:grid-cols-2 gap-6 text-left">
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Website</h4>
                <p className="text-emerald-600">growglobal.cloud</p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Email</h4>
                <p className="text-emerald-600">hello@growglobal.cloud</p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Headquarters</h4>
                <p className="text-gray-600">GGS Finland Oy<br />Savonlinna, Finland</p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-2">Follow Us</h4>
                <p className="text-gray-600">@growglobalcloud</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 text-gray-500">
            <span className="text-2xl">🇫🇮</span>
            <span>Made with ❤️ in Finland</span>
            <span className="text-2xl">🇮🇳</span>
          </div>

          <p className="text-sm text-gray-400 mt-8">
            © 2024 GGS Finland Oy. All rights reserved.
          </p>
        </div>
      </section>
    </div>
  );
}
