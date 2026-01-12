import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { SubdomainRouter } from "@/components/SubdomainRouter";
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
import { StorefrontRoute, CheckoutRoute, OrderConfirmationRoute, ProductDetailRoute } from "@/components/StorefrontRoute";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <SubdomainRouter>
              <Routes>
                {/* App routes - these take priority */}
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/create-store" element={<CreateStore />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/builder" element={<Builder />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/new" element={<AddProduct />} />
                <Route path="/products/gallery" element={<ProductGallery />} />
                <Route path="/products/:id/edit" element={<AddProduct />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/orders" element={<Orders />} />
                <Route path="/onboarding" element={<Onboarding />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/ledger" element={<Ledger />} />
                <Route path="/leads" element={<Leads />} />
                <Route path="/wallet" element={<Wallet />} />
                <Route path="/migrate" element={<Migrate />} />
                <Route path="/reels" element={<ShoppingReels />} />
                <Route path="/store-reels" element={<StoreReels />} />
                <Route path="/affiliate" element={<AffiliateSignup />} />
                <Route path="/affiliate/dashboard" element={<AffiliateDashboard />} />
                <Route path="/not-found" element={<NotFound />} />
                {/* Demo storefront - no database required */}
                <Route path="/demo-store" element={<DemoStorefront />} />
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
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;