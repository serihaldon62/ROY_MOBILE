import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { SubdomainRouter } from "@/components/SubdomainRouter";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Builder from "./pages/Builder";
import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import ProductGallery from "./pages/ProductGallery";
import Settings from "./pages/Settings";
import Orders from "./pages/Orders";
import Onboarding from "./pages/Onboarding";
import Analytics from "./pages/Analytics";
import Ledger from "./pages/Ledger";
import Storefront from "./pages/Storefront";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <SubdomainRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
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
              {/* Public storefront routes - clean URL format */}
              <Route path="/:slug" element={<Storefront />} />
              <Route path="/:slug/checkout" element={<Checkout />} />
              <Route path="/:slug/order-confirmation" element={<OrderConfirmation />} />
              {/* Legacy store routes for backwards compatibility */}
              <Route path="/store/:slug" element={<Storefront />} />
              <Route path="/store/:slug/checkout" element={<Checkout />} />
              <Route path="/store/:slug/order-confirmation" element={<OrderConfirmation />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </SubdomainRouter>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;