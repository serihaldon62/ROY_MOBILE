import { useState } from "react";
import { ShoppingCart, MessageCircle, ArrowRight, Plus, Minus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";

// Demo products data - no database required
const DEMO_PRODUCTS = [
  {
    id: "1",
    name: "Premium Organic Cotton T-Shirt",
    description: "Crafted from 100% organic cotton, this premium t-shirt offers unparalleled comfort and sustainability.",
    price: 49.99,
    compare_at_price: 69.99,
    images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400"],
    category: "Clothing",
    inventory_quantity: 25,
  },
  {
    id: "2",
    name: "Handwoven Jute Tote Bag",
    description: "Eco-friendly handwoven jute bag perfect for shopping and everyday use.",
    price: 34.99,
    compare_at_price: null,
    images: ["https://images.unsplash.com/photo-1544816155-12df9643f363?w=400"],
    category: "Bags",
    inventory_quantity: 50,
  },
  {
    id: "3",
    name: "Artisan Ceramic Mug Set",
    description: "Set of 4 handcrafted ceramic mugs with unique glaze patterns.",
    price: 59.99,
    compare_at_price: 79.99,
    images: ["https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400"],
    category: "Home",
    inventory_quantity: 15,
  },
  {
    id: "4",
    name: "Bamboo Wireless Charger",
    description: "Sustainable bamboo wireless charger compatible with all Qi-enabled devices.",
    price: 29.99,
    compare_at_price: null,
    images: ["https://images.unsplash.com/photo-1586816879360-004f5b0c51e5?w=400"],
    category: "Electronics",
    inventory_quantity: 100,
  },
];

const DEMO_STORE = {
  name: "EcoStore Demo",
  tagline: "Sustainable Living, Beautiful Products",
  description: "Discover our curated collection of eco-friendly and artisan products.",
  primary_color: "#10B981",
  whatsapp: "919876543210",
};

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

const DemoStorefront = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = [...new Set(DEMO_PRODUCTS.map((p) => p.category))];
  const filteredProducts = selectedCategory
    ? DEMO_PRODUCTS.filter((p) => p.category === selectedCategory)
    : DEMO_PRODUCTS;

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleAddToCart = (product: typeof DEMO_PRODUCTS[0]) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        { id: product.id, name: product.name, price: product.price, quantity: 1, image: product.images?.[0] },
      ];
    });
    toast.success(`${product.name} added to cart`);
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.id !== id));
    } else {
      setCartItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, quantity } : item))
      );
    }
  };

  const removeItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleEnquire = (product: typeof DEMO_PRODUCTS[0]) => {
    const message = encodeURIComponent(
      `Hi! I'm interested in "${product.name}" priced at $${product.price.toFixed(2)} from ${DEMO_STORE.name}. Could you please share more details?`
    );
    const whatsappUrl = `https://wa.me/${DEMO_STORE.whatsapp}?text=${message}`;
    window.open(whatsappUrl, "_blank");
  };

  const primaryColor = DEMO_STORE.primary_color;

  return (
    <>
      <Helmet>
        <title>{DEMO_STORE.name} | Shop Now</title>
        <meta name="description" content={DEMO_STORE.description} />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Announcement Bar */}
        <div
          className="text-center py-2 text-sm font-medium text-white"
          style={{ backgroundColor: primaryColor }}
        >
          🎉 Free shipping on orders over $50! | Demo Store - No Real Transactions
        </div>

        {/* Header */}
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                  style={{ backgroundColor: primaryColor }}
                >
                  E
                </div>
                <span className="font-bold text-xl text-foreground">{DEMO_STORE.name}</span>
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
                {categories.map((cat) => (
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
                                <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-md" />
                              )}
                              <div className="flex-1">
                                <h4 className="font-medium text-sm">{item.name}</h4>
                                <p className="text-sm font-semibold" style={{ color: primaryColor }}>
                                  ${item.price.toFixed(2)}
                                </p>
                                <div className="flex items-center gap-2 mt-2">
                                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 hover:bg-background rounded">
                                    <Minus className="w-4 h-4" />
                                  </button>
                                  <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 hover:bg-background rounded">
                                    <Plus className="w-4 h-4" />
                                  </button>
                                  <button onClick={() => removeItem(item.id)} className="p-1 hover:bg-background rounded ml-auto text-destructive">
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
                          <Button className="w-full text-white touch-manipulation" style={{ backgroundColor: primaryColor }} onClick={() => toast.info("This is a demo store - checkout is disabled")}>
                            Checkout (Demo)
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="py-16 md:py-24" style={{ background: `linear-gradient(135deg, ${primaryColor}15 0%, transparent 100%)` }}>
          <div className="container mx-auto px-4 text-center">
            <div className="inline-block px-4 py-1 bg-primary/10 rounded-full text-sm font-medium mb-4" style={{ color: primaryColor }}>
              ✨ AI-Generated Demo Store
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{DEMO_STORE.tagline}</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">{DEMO_STORE.description}</p>
            <Button size="lg" className="text-white" style={{ backgroundColor: primaryColor }} onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}>
              Shop Now
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </section>

        {/* Products */}
        <section id="products" className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground">{selectedCategory || "All Products"}</h2>
              <p className="text-muted-foreground">{filteredProducts.length} products</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {filteredProducts.map((product) => (
                <div key={product.id} className="group bg-card rounded-xl overflow-hidden border border-border hover:shadow-lg transition-all duration-300">
                  <div className="aspect-square relative overflow-hidden bg-secondary">
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    {product.compare_at_price && product.compare_at_price > product.price && (
                      <span className="absolute top-2 left-2 px-2 py-1 text-xs font-semibold rounded-full text-white" style={{ backgroundColor: primaryColor }}>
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
                        <span className="text-sm text-muted-foreground line-through">${product.compare_at_price.toFixed(2)}</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button className="flex-1 text-white" size="sm" style={{ backgroundColor: primaryColor }} onClick={() => handleAddToCart(product)}>
                        Buy
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1" onClick={() => handleEnquire(product)}>
                        <MessageCircle className="w-4 h-4 mr-1" />
                        Enquire
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border py-8">
          <div className="container mx-auto px-4 text-center">
            <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} {DEMO_STORE.name}. Powered by GrowGlobal</p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default DemoStorefront;