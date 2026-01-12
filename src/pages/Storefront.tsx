import { useState, useEffect, useMemo } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { ShoppingCart, Menu, X, Plus, Minus, Trash2, ArrowRight, MessageCircle, Star, Truck, Shield, RefreshCw, Mail, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import { LiveIndicator } from "@/components/live/LiveIndicator";

interface SectionContent {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  description?: string;
  text?: string;
  backgroundColor?: string;
  textAlign?: string;
  testimonialText?: string;
  testimonialAuthor?: string;
}

interface Section {
  id: string;
  type: string;
  label: string;
  content?: SectionContent;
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
  user_id: string;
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

const Storefront = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get("preview") === "true";
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [sellerWhatsApp, setSellerWhatsApp] = useState<string | null>(null);

  // Select stable state references to avoid infinite re-renders
  const storeSlug = slug || "";
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);

  // Derive cart values from stable state
  const cartItems = items[storeSlug] || [];
  const cartTotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  useEffect(() => {
    const fetchStoreAndProducts = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }

      try {
        // Fetch store using secure view that only exposes public-safe columns
        const { data: storeData, error: storeError } = await supabase
          .from("public_store_info")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();

        if (storeError) {
          console.error("[Storefront] Store error:", storeError);
          setLoading(false);
          return;
        }

        if (!storeData) {
          setLoading(false);
          return;
        }

        // For non-preview mode, check if store is published
        if (!isPreview && !storeData.is_published) {
          setLoading(false);
          return;
        }

        setStore(storeData);

        // Fetch seller's WhatsApp number using secure RPC function (only exposes phone number)
        const { data: whatsappNumber } = await supabase
          .rpc('get_seller_whatsapp', { seller_user_id: storeData.user_id });

        if (whatsappNumber) {
          setSellerWhatsApp(whatsappNumber);
        }

        // Fetch products - RLS allows public to view active products in published stores
        const { data: productsData, error: productsError } = await supabase
          .from("products")
          .select("*")
          .eq("store_id", storeData.id)
          .eq("is_active", true);

        if (productsError) {
          console.error("[Storefront] Products error:", productsError);
        }

        setProducts(productsData || []);
      } catch (error) {
        console.error("[Storefront] Unexpected error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStoreAndProducts();
  }, [slug, isPreview]);

  // Parse sections from theme_config
  const sections = useMemo((): Section[] => {
    if (store?.theme_config && typeof store.theme_config === 'object') {
      const config = store.theme_config as { sections?: Section[] };
      if (Array.isArray(config.sections) && config.sections.length > 0) {
        return config.sections;
      }
    }
    // Default sections if none configured
    return [
      { 
        id: "default-hero", 
        type: "hero", 
        label: "Hero Banner",
        content: {
          title: store?.tagline || `Welcome to ${store?.name}`,
          subtitle: store?.description || "Discover amazing products at great prices",
          buttonText: "Shop Now"
        }
      },
      { id: "default-products", type: "products", label: "Products" },
    ];
  }, [store]);

  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];
  const filteredProducts = selectedCategory
    ? products.filter((p) => p.category === selectedCategory)
    : products;

  const handleAddToCart = (product: Product) => {
    if (!slug) return;
    addItem(slug, {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images?.[0],
    });
    toast.success(`${product.name} added to cart`);
  };

  const handleEnquire = (product: Product) => {
    const phone = sellerWhatsApp?.replace(/\D/g, "") || "";
    const message = encodeURIComponent(
      `Hi! I'm interested in "${product.name}" priced at $${product.price.toFixed(2)} from ${store?.name}. Could you please share more details?`
    );
    const whatsappUrl = phone 
      ? `https://wa.me/${phone}?text=${message}`
      : `https://wa.me/?text=${message}`;
    window.open(whatsappUrl, "_blank");
  };

  const primaryColor = store?.primary_color || "#10B981";

  // Render a section based on its type
  const renderSection = (section: Section) => {
    const content = section.content || {};
    
    switch (section.type) {
      case "hero":
        return (
          <section 
            key={section.id}
            className="py-16 md:py-24"
            style={{ background: `linear-gradient(135deg, ${primaryColor}15 0%, transparent 100%)` }}
          >
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
                {content.title || store?.tagline || `Welcome to ${store?.name}`}
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
                {content.subtitle || store?.description || "Discover amazing products at great prices"}
              </p>
              <Button 
                size="lg" 
                className="text-white"
                style={{ backgroundColor: primaryColor }}
                onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
              >
                {content.buttonText || "Shop Now"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </section>
        );

      case "products":
        return (
          <section key={section.id} id="products" className="py-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-display font-bold text-foreground">
                {content.title || selectedCategory || "All Products"}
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
                    <Link to={`/${slug}/product/${product.id}${isPreview ? "?preview=true" : ""}`}>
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
                    </Link>
                    <div className="p-4">
                      <Link to={`/${slug}/product/${product.id}${isPreview ? "?preview=true" : ""}`}>
                        <h3 className="font-medium text-foreground mb-1 truncate hover:underline">{product.name}</h3>
                      </Link>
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
                      <div className="flex gap-2">
                        <Button
                          className="flex-1 text-white"
                          size="sm"
                          style={{ backgroundColor: primaryColor }}
                          onClick={() => handleAddToCart(product)}
                          disabled={product.inventory_quantity <= 0}
                        >
                          {product.inventory_quantity <= 0 ? "Out of Stock" : "Buy"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleEnquire(product)}
                        >
                          <MessageCircle className="w-4 h-4 mr-1" />
                          Enquire
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );

      case "text":
        return (
          <section key={section.id} className="py-10">
            {content.title && (
              <h3 className="text-xl font-display font-bold text-foreground mb-4 text-center">
                {content.title}
              </h3>
            )}
            <p className="text-muted-foreground max-w-2xl mx-auto text-center">
              {content.description || content.text || ""}
            </p>
          </section>
        );

      case "announcement":
        return (
          <div key={section.id} className="bg-primary text-primary-foreground py-3 px-4 text-center text-sm font-medium rounded-lg my-4">
            <Zap className="w-4 h-4 inline-block mr-2" />
            {content.title || content.text || "🎉 Special offer!"}
          </div>
        );

      case "testimonials":
        return (
          <section key={section.id} className="py-12">
            <h3 className="text-2xl font-display font-bold text-foreground mb-8 text-center">
              {content.title || "What Our Customers Say"}
            </h3>
            <div className="max-w-lg mx-auto bg-card border border-border rounded-2xl p-8 shadow-sm">
              <div className="flex justify-center gap-1 mb-6">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                ))}
              </div>
              <p className="text-lg text-muted-foreground italic mb-6 text-center">
                "{content.testimonialText || "Amazing products and fast delivery! Will definitely order again."}"
              </p>
              <p className="font-medium text-foreground text-center">
                — {content.testimonialAuthor || "Happy Customer"}
              </p>
            </div>
          </section>
        );

      case "trust-badges":
        return (
          <section key={section.id} className="py-10 border-y border-border bg-muted/50 my-4 -mx-4 px-4">
            <div className="flex flex-wrap justify-center gap-8 md:gap-16">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Truck className="w-6 h-6 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-foreground text-sm">Free Shipping</p>
                  <p className="text-xs text-muted-foreground">On orders $50+</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-foreground text-sm">Secure Payment</p>
                  <p className="text-xs text-muted-foreground">100% protected</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <RefreshCw className="w-6 h-6 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-foreground text-sm">Easy Returns</p>
                  <p className="text-xs text-muted-foreground">30-day policy</p>
                </div>
              </div>
            </div>
          </section>
        );

      case "newsletter":
        return (
          <section key={section.id} className="py-12 bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl my-4">
            <div className="text-center">
              <Mail className="w-10 h-10 text-primary mx-auto mb-4" />
              <h3 className="text-2xl font-display font-bold text-foreground mb-2">
                {content.title || "Stay Updated"}
              </h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {content.subtitle || "Subscribe for exclusive offers and updates"}
              </p>
              <div className="flex gap-2 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 rounded-lg border border-border bg-background text-sm"
                />
                <Button style={{ backgroundColor: primaryColor }} className="text-white">Subscribe</Button>
              </div>
            </div>
          </section>
        );

      case "collection":
        return (
          <section key={section.id} className="py-8">
            <h3 className="text-2xl font-display font-bold text-foreground mb-6 text-center">
              {content.title || "Shop by Category"}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.length > 0 ? categories.map((cat, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedCategory(cat)}
                  className="aspect-square bg-gradient-to-br from-secondary to-muted rounded-xl flex items-center justify-center hover:shadow-lg transition-shadow cursor-pointer group"
                >
                  <p className="font-medium text-foreground group-hover:text-primary transition-colors">{cat}</p>
                </button>
              )) : (
                ["Category 1", "Category 2", "Category 3", "Category 4"].map((cat, i) => (
                  <div
                    key={i}
                    className="aspect-square bg-gradient-to-br from-secondary to-muted rounded-xl flex items-center justify-center"
                  >
                    <p className="font-medium text-muted-foreground">{cat}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        );

      case "featured":
        return (
          <section key={section.id} className="py-12">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="w-full md:w-1/2 aspect-square bg-gradient-to-br from-secondary to-muted rounded-2xl flex items-center justify-center">
                <ShoppingCart className="w-20 h-20 text-muted-foreground" />
              </div>
              <div className="w-full md:w-1/2 text-center md:text-left">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary mb-2 block">
                  Featured
                </span>
                <h3 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-3">
                  {content.title || "Featured Product"}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {content.description || "Product description goes here. Highlight the key features and benefits."}
                </p>
                <Button style={{ backgroundColor: primaryColor }} className="text-white" size="lg">
                  {content.buttonText || "Shop Now"}
                </Button>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary/30">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading store...</p>
        </div>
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
          <Button asChild>
            <Link to="/">Go Home</Link>
          </Button>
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
        {/* Announcement Bar */}
        <div 
          className="text-center py-2 text-sm font-medium text-white"
          style={{ backgroundColor: primaryColor }}
        >
          🎉 Free shipping on orders over $50!
        </div>

        {/* Header */}
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-16">
              {/* Logo */}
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

              {/* Desktop Nav */}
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

              {/* Actions */}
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
                                      onClick={() => updateQuantity(slug || "", item.id, item.quantity - 1)}
                                      className="p-1 hover:bg-background rounded"
                                    >
                                      <Minus className="w-4 h-4" />
                                    </button>
                                    <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                                    <button
                                      onClick={() => updateQuantity(slug || "", item.id, item.quantity + 1)}
                                      className="p-1 hover:bg-background rounded"
                                    >
                                      <Plus className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => removeItem(slug || "", item.id)}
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
                              <Link to={`/${slug}/checkout`}>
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

          {/* Mobile Menu */}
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

        {/* Dynamic Sections from Builder */}
        {sections.map((section) => (
          <div key={section.id} className="container mx-auto px-4">
            {renderSection(section)}
          </div>
        ))}

        {/* Footer */}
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
};

export default Storefront;
