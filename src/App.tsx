import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { SubdomainRouter } from "@/components/SubdomainRouter";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { GeoGate } from "@/components/GeoGate";
import { GlobalMeditationPlayer } from "@/components/meditation/GlobalMeditationPlayer";
import { GlobalSpotifyPlayer } from "@/components/spotify/GlobalSpotifyPlayer";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import CreateStore from "./pages/CreateStore";
import Builder from "./pages/Builder";
import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import ProductGallery from "./pages/ProductGallery";
import Settings from "./pages/Settings";
import Orders from "./pages/Orders";
import Onboarding from "./pages/Onboarding";
import Analytics from "./pages/Analytics";
import Ledger from "./pages/Ledger";
import Leads from "./pages/Leads";
import Storefront from "./pages/Storefront";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import DemoStorefront from "./pages/DemoStorefront";
import NotFound from "./pages/NotFound";
import AffiliateSignup from "./pages/AffiliateSignup";
import AffiliateDashboard from "./pages/AffiliateDashboard";
import StoreReels from "./pages/StoreReels";
import ShoppingReels from "./pages/ShoppingReels";
import Wallet from "./pages/Wallet";
import Migrate from "./pages/Migrate";
import AIBusinessHelper from "./pages/AIBusinessHelper";
import BuyCredits from "./pages/BuyCredits";
import AISocialContent from "./pages/AISocialContent";
import BuyVideoCredits from "./pages/BuyVideoCredits";
import MentalWellBeing from "./pages/MentalWellBeing";
import LiveWatch from "./pages/LiveWatch";
import WorkflowGuide from "./pages/WorkflowGuide";
import FreelancerGuide from "./pages/workflows/FreelancerGuide";
import StoreOwnerGuide from "./pages/workflows/StoreOwnerGuide";
import EcommerceGuide from "./pages/workflows/EcommerceGuide";
import InstagramSellerGuide from "./pages/workflows/InstagramSellerGuide";
import DigitalMarketerGuide from "./pages/workflows/DigitalMarketerGuide";
import IndependentArtistGuide from "./pages/workflows/IndependentArtistGuide";
import SocialAds from "./pages/SocialAds";
import ResetPassword from "./pages/ResetPassword";
import Marketplace from "./pages/Marketplace";
import FreeStoreGiveaway from "./pages/FreeStoreGiveaway";
import MarketingBrochure from "./pages/MarketingBrochure";
import VideoCommerce from "./pages/VideoCommerce";
import { StorefrontRoute, CheckoutRoute, OrderConfirmationRoute, ProductDetailRoute } from "@/components/StorefrontRoute";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <GeoGate>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <GlobalMeditationPlayer />
            <GlobalSpotifyPlayer />
          <BrowserRouter>
            <SubdomainRouter>
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/not-found" element={<NotFound />} />
                <Route path="/demo-store" element={<DemoStorefront />} />
                <Route path="/affiliate" element={<AffiliateSignup />} />
                <Route path="/reels" element={<ShoppingReels />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/free-store" element={<FreeStoreGiveaway />} />
                <Route path="/brochure" element={<MarketingBrochure />} />
                <Route path="/video-commerce" element={<VideoCommerce />} />
                <Route path="/workflow-guide" element={<WorkflowGuide />} />
                <Route path="/how-to-use-as-freelancer" element={<FreelancerGuide />} />
                <Route path="/how-to-use-as-store-owner" element={<StoreOwnerGuide />} />
                <Route path="/how-to-use-as-ecommerce-merchant" element={<EcommerceGuide />} />
                <Route path="/how-to-use-as-instagram-seller" element={<InstagramSellerGuide />} />
                <Route path="/how-to-use-as-digital-marketer" element={<DigitalMarketerGuide />} />
                <Route path="/how-to-use-as-independent-artist" element={<IndependentArtistGuide />} />
                <Route path="/live/:streamId" element={<LiveWatch />} />
                
                {/* Protected routes - require authentication */}
                <Route path="/create-store" element={<ProtectedRoute><CreateStore /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/builder" element={<ProtectedRoute><Builder /></ProtectedRoute>} />
                <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
                <Route path="/products/new" element={<ProtectedRoute><AddProduct /></ProtectedRoute>} />
                <Route path="/products/gallery" element={<ProtectedRoute><ProductGallery /></ProtectedRoute>} />
                <Route path="/products/:id/edit" element={<ProtectedRoute><AddProduct /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
                <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
                <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
                <Route path="/ledger" element={<ProtectedRoute><Ledger /></ProtectedRoute>} />
                <Route path="/leads" element={<ProtectedRoute><Leads /></ProtectedRoute>} />
                <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
                <Route path="/migrate" element={<ProtectedRoute><Migrate /></ProtectedRoute>} />
                <Route path="/ai-helper" element={<ProtectedRoute><AIBusinessHelper /></ProtectedRoute>} />
                <Route path="/well-being" element={<ProtectedRoute><MentalWellBeing /></ProtectedRoute>} />
                <Route path="/buy-credits" element={<ProtectedRoute><BuyCredits /></ProtectedRoute>} />
                <Route path="/store-reels" element={<ProtectedRoute><StoreReels /></ProtectedRoute>} />
                <Route path="/social-ads" element={<ProtectedRoute><SocialAds /></ProtectedRoute>} />
                <Route path="/social-content" element={<ProtectedRoute><AISocialContent /></ProtectedRoute>} />
                <Route path="/buy-video-credits" element={<ProtectedRoute><BuyVideoCredits /></ProtectedRoute>} />
                <Route path="/affiliate/dashboard" element={<ProtectedRoute><AffiliateDashboard /></ProtectedRoute>} />
                
                {/* Legacy store routes for backwards compatibility */}
                <Route path="/store/:slug" element={<Storefront />} />
                <Route path="/store/:slug/checkout" element={<Checkout />} />
                <Route path="/store/:slug/order-confirmation" element={<OrderConfirmation />} />
                
                {/* Clean URL storefront routes - must be LAST and validate slug */}
                <Route path="/:slug" element={<StorefrontRoute />} />
                <Route path="/:slug/product/:productId" element={<ProductDetailRoute />} />
                <Route path="/:slug/checkout" element={<CheckoutRoute />} />
                <Route path="/:slug/order-confirmation" element={<OrderConfirmationRoute />} />
                
                {/* Catch-all 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </SubdomainRouter>
          </BrowserRouter>
          <OfflineIndicator />
          </TooltipProvider>
        </GeoGate>
      </LanguageProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;