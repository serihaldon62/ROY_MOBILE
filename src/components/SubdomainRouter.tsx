import { useEffect, useState } from "react";
import { useSubdomainStore } from "@/hooks/useSubdomainStore";
import { Routes, Route, Link } from "react-router-dom";
import { ShoppingCart, Menu, X, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import { LiveIndicator } from "@/components/live/LiveIndicator";

interface SubdomainRouterProps {
  children: React.ReactNode;
}

interface Store {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  primary_color: string | null;
  theme_config: any;
}

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[] | null;
  category: string | null;
  inventory_quantity: number;
}

/**
 * This component detects if we're on a store subdomain (e.g., mystore.growglobal.cloud)
 * and renders the storefront directly instead of the main app routes.
 */
export function SubdomainRouter({ children }: SubdomainRouterProps) {
  const { slug, isSubdomain } = useSubdomainStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Redirect www subdomain to non-www version
    const hostname = window.location.hostname;
    if (hostname.startsWith('www.')) {
      const nonWwwHost = hostname.replace('www.', '');
      const newUrl = `${window.location.protocol}//${nonWwwHost}${window.location.pathname}${window.location.search}${window.location.hash}`;
      window.location.replace(newUrl);
      return;
    }
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // If we're on a store subdomain, render storefront routes only
  if (isSubdomain && slug) {
    return (
      <Routes>
        <Route path="/" element={<StorefrontDirect slug={slug} />} />
        <Route path="/checkout" element={<CheckoutRedirect slug={slug} />} />
        <Route path="/order-confirmation" element={<OrderConfirmationRedirect slug={slug} />} />
        <Route path="*" element={<StorefrontDirect slug={slug} />} />
      </Routes>
    );
  }

  // Otherwise, render normal app routes
  return <>{children}</>;
}

// Storefront component that accepts slug as prop (for subdomain routing)
function StorefrontDirect({ slug }: { slug: string }) {
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  // Select stable state references to avoid infinite re-renders
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);

  // Derive cart values from stable state
  const cartItems = items[slug] || [];
  const cartTotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  useEffect(() => {
    const fetchStoreAndProducts = async () => {
      const { data: storeData, error: storeError } = await supabase
        .from("stores")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();

      if (storeError || !storeData) {
        setLoading(false);
        return;
      }

      setStore(storeData);

      const { data: productsData } = await supabase
        .from("products")
        .select("*")
        .eq("store_id", storeData.id)
        .eq("is_active", true);

      setProducts(productsData || []);
      setLoading(false);
    };

    fetchStoreAndProducts();
  }, [slug]);

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];
  const filteredProducts = selectedCategory
    ? products.filter((p) => p.category === selectedCategory)
    : products;

  const handleAddToCart = (product: Product) => {
    addItem(slug, {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images?.[0],
    });
    toast.success(`${product.name} added to cart`);
  };

  const primaryColor = store?.primary_color || "#10B981";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Store Not Found</h1>
          <p className="text-muted-foreground mb-4">
            This store doesn't exist or isn't published yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{store.name} | Shop Now</title>
        <meta name="description" content={store.description || store.tagline || `Shop at ${store.name}`} />
      </Helmet>

      <div className="min-h-screen bg-background" style={{ "--store-primary": primaryColor } as React.CSSProperties}>
        <div 
          className="text-center py-2 text-sm font-medium text-white"
          style={{ backgroundColor: primaryColor }}
        >
          🎉 Free shipping on orders over $50!
        </div>

        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                {store.logo_url ? (
                  <img src={store.logo_url} alt={store.name} className="h-10 w-auto" />
                ) : (
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {store.name.charAt(0)}
                  </div>
                )}
                <span className="font-display font-bold text-xl text-foreground hidden sm:block">
                  {store.name}
                </span>
              </div>

              <nav className="hidden md:flex items-center gap-6">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`text-sm font-medium transition-colors ${
                    !selectedCategory ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  All Products
                </button>
                {categories.slice(0, 4).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-sm font-medium transition-colors ${
                      selectedCategory === cat ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </nav>

              <div className="flex items-center gap-4">
                <Sheet open={cartOpen} onOpenChange={setCartOpen}>
                  <SheetTrigger asChild>
                    <button className="relative p-2 hover:bg-secondary rounded-lg transition-colors">
                      <ShoppingCart className="w-5 h-5" />
                      {cartCount > 0 && (
                        <span 
                          className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs flex items-center justify-center text-white"
                          style={{ backgroundColor: primaryColor }}
                        >
                          {cartCount}
                        </span>
                      )}
                    </button>
                  </SheetTrigger>
                  <SheetContent className="w-full sm:max-w-md flex flex-col max-h-[100dvh]">
                    <SheetHeader>
                      <SheetTitle>Your Cart ({cartCount})</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6 flex-1 flex flex-col overflow-hidden">
                      {cartItems.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                          <div className="text-center">
                            <ShoppingCart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">Your cart is empty</p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex-1 overflow-auto space-y-4">
                            {cartItems.map((item) => (
                              <div key={item.id} className="flex gap-4 p-4 bg-secondary rounded-lg">
                                {item.image && (
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-16 h-16 object-cover rounded-md"
                                  />
                                )}
                                <div className="flex-1">
                                  <h4 className="font-medium text-sm">{item.name}</h4>
                                  <p className="text-sm font-semibold" style={{ color: primaryColor }}>
                                    ${item.price.toFixed(2)}
                                  </p>
                                  <div className="flex items-center gap-2 mt-2">
                                    <button
                                      onClick={() => updateQuantity(slug, item.id, item.quantity - 1)}
                                      className="p-1 hover:bg-background rounded"
                                    >
                                      <Minus className="w-4 h-4" />
                                    </button>
                                    <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                                    <button
                                      onClick={() => updateQuantity(slug, item.id, item.quantity + 1)}
                                      className="p-1 hover:bg-background rounded"
                                    >
                                      <Plus className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => removeItem(slug, item.id)}
                                      className="p-1 hover:bg-background rounded ml-auto text-destructive"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div
                            className="border-t border-border pt-4 mt-4 space-y-4 bg-background relative z-10"
                            style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
                          >
                            <div className="flex justify-between text-lg font-semibold">
                              <span>Total</span>
                              <span>${cartTotal.toFixed(2)}</span>
                            </div>
                            <Button 
                              className="w-full text-white touch-manipulation"
                              style={{ backgroundColor: primaryColor }}
                              asChild
                            >
                              <Link to="/checkout">
                                Checkout
                                <ArrowRight className="w-4 h-4 ml-2" />
                              </Link>
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  </SheetContent>
                </Sheet>

                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden border-t border-border">
              <nav className="container mx-auto px-4 py-4 space-y-2">
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-2 text-foreground font-medium"
                >
                  All Products
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left py-2 text-muted-foreground"
                  >
                    {cat}
                  </button>
                ))}
              </nav>
            </div>
          )}
        </header>

        <section 
          className="py-16 md:py-24"
          style={{ background: `linear-gradient(135deg, ${primaryColor}15 0%, transparent 100%)` }}
        >
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
              {store.tagline || `Welcome to ${store.name}`}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              {store.description || "Discover amazing products at great prices"}
            </p>
            <Button 
              size="lg" 
              className="text-white"
              style={{ backgroundColor: primaryColor }}
              onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
            >
              Shop Now
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </section>

        <section id="products" className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-display font-bold text-foreground">
                {selectedCategory || "All Products"}
              </h2>
              <p className="text-muted-foreground">{filteredProducts.length} products</p>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-muted-foreground">No products available yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="group bg-card rounded-xl overflow-hidden border border-border hover:shadow-lg transition-all duration-300"
                  >
                    <div className="aspect-square relative overflow-hidden bg-secondary">
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingCart className="w-12 h-12 text-muted-foreground" />
                        </div>
                      )}
                      {product.compare_at_price && product.compare_at_price > product.price && (
                        <span 
                          className="absolute top-2 left-2 px-2 py-1 text-xs font-semibold rounded-full text-white"
                          style={{ backgroundColor: primaryColor }}
                        >
                          Sale
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium text-foreground mb-1 truncate">{product.name}</h3>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="font-semibold" style={{ color: primaryColor }}>
                          ${product.price.toFixed(2)}
                        </span>
                        {product.compare_at_price && product.compare_at_price > product.price && (
                          <span className="text-sm text-muted-foreground line-through">
                            ${product.compare_at_price.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <Button
                        className="w-full text-white"
                        size="sm"
                        style={{ backgroundColor: primaryColor }}
                        onClick={() => handleAddToCart(product)}
                        disabled={product.inventory_quantity <= 0}
                      >
                        {product.inventory_quantity <= 0 ? "Out of Stock" : "Add to Cart"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <footer className="border-t border-border py-8">
          <div className="container mx-auto px-4 text-center">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} {store.name}. Powered by GrowGlobal
            </p>
          </div>
        </footer>

        {/* Live Stream Indicator */}
        <LiveIndicator
          storeId={store.id}
          storeName={store.name}
          primaryColor={primaryColor}
        />
      </div>
    </>
  );
}

function CheckoutRedirect({ slug }: { slug: string }) {
  useEffect(() => {
    window.location.href = `/${slug}/checkout`;
  }, [slug]);
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
    </div>
  );
}

function OrderConfirmationRedirect({ slug }: { slug: string }) {
  useEffect(() => {
    window.location.href = `/${slug}/order-confirmation`;
  }, [slug]);
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
    </div>
  );
}
