import { useParams, Navigate } from "react-router-dom";
import Storefront from "@/pages/Storefront";
import Checkout from "@/pages/Checkout";
import OrderConfirmation from "@/pages/OrderConfirmation";
import ProductDetail from "@/pages/ProductDetail";

// Reserved routes that should NOT be treated as store slugs
const RESERVED_ROUTES = [
  'auth',
  'dashboard',
  'builder',
  'products',
  'settings',
  'orders',
  'onboarding',
  'analytics',
  'ledger',
  'leads',
  'store',
  'store-reels',
  'reels',
  'affiliate',
  'create-store',
  'demo-store',
  'migrate',
  'wallet',
  'ai-helper',
  'api',
  'admin',
  'login',
  'signup',
  'register',
  'checkout',
  'cart',
  'account',
  'profile',
  'help',
  'support',
  'about',
  'contact',
  'terms',
  'privacy',
  'blog',
  'pricing',
  'features',
  'not-found',
  'workflow-guide',
  'how-to-use-as-freelancer',
  'how-to-use-as-store-owner',
  'how-to-use-as-ecommerce-merchant',
  'how-to-use-as-instagram-seller',
  'how-to-use-as-digital-marketer',
  'how-to-use-as-independent-artist',
  'well-being',
  'buy-credits',
  'live',
  'free-store',
  'social-ads',
  'social-content',
  'buy-video-credits',
  'marketplace',
  'reset-password',
  'our-journey',
  'brochure',
];

export function StorefrontRoute() {
  const { slug } = useParams<{ slug: string }>();
  
  // If slug is empty or matches a reserved route, redirect to 404
  if (!slug || RESERVED_ROUTES.includes(slug.toLowerCase())) {
    return <Navigate to="/not-found" replace />;
  }
  
  return <Storefront />;
}

export function CheckoutRoute() {
  const { slug } = useParams<{ slug: string }>();
  
  if (!slug || RESERVED_ROUTES.includes(slug.toLowerCase())) {
    return <Navigate to="/not-found" replace />;
  }
  
  return <Checkout />;
}

export function OrderConfirmationRoute() {
  const { slug } = useParams<{ slug: string }>();
  
  if (!slug || RESERVED_ROUTES.includes(slug.toLowerCase())) {
    return <Navigate to="/not-found" replace />;
  }
  
  return <OrderConfirmation />;
}

export function ProductDetailRoute() {
  const { slug } = useParams<{ slug: string }>();
  
  if (!slug || RESERVED_ROUTES.includes(slug.toLowerCase())) {
    return <Navigate to="/not-found" replace />;
  }
  
  return <ProductDetail />;
}
