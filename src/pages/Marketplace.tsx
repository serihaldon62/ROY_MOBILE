import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  MapPin,
  Search,
  Store,
  Star,
  ArrowLeft,
  Filter,
  Loader2,
  Navigation,
  Grid,
  List,
  X,
  Package,
  ShoppingCart,
  Plus,
  Check,
  ArrowRight,
  LogIn,
  Rocket,
} from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface MarketplaceStore {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  tagline: string | null;
  logo_url: string | null;
  primary_color: string | null;
  city: string | null;
  country: string | null;
  niches: string[] | null;
  business_type: string | null;
  average_rating: number | null;
  total_reviews: number | null;
  created_at: string;
}

interface MarketplaceProduct {
  id: string;
  name: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[] | null;
  category: string | null;
  store_id: string;
  store_name: string;
  store_slug: string;
  store_logo: string | null;
  store_color: string | null;
  store_rating: number | null;
  store_reviews: number | null;
}

const BUSINESS_TYPES = [
  { value: "all", label: "All Categories" },
  { value: "fashion", label: "Fashion & Apparel" },
  { value: "electronics", label: "Electronics" },
  { value: "food", label: "Food & Beverages" },
  { value: "beauty", label: "Beauty & Wellness" },
  { value: "home", label: "Home & Living" },
  { value: "art", label: "Art & Crafts" },
  { value: "services", label: "Services" },
  { value: "other", label: "Other" },
];

const SORT_OPTIONS = [
  { value: "recent", label: "Recently Added" },
  { value: "rating", label: "Highest Rated" },
  { value: "reviews", label: "Most Reviewed" },
  { value: "name", label: "Name A-Z" },
];

const PRODUCT_SORT_OPTIONS = [
  { value: "recent", label: "Recently Added" },
  { value: "price_low", label: "Price: Low to High" },
  { value: "price_high", label: "Price: High to Low" },
  { value: "name", label: "Name A-Z" },
];

const PRODUCTS_PER_PAGE = 24;

const Marketplace = () => {
  const { formatPrice } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const cartItems = useCartStore((state) => state.items);
  const addToCart = useCartStore((state) => state.addItem);
  const [addedProducts, setAddedProducts] = useState<Set<string>>(new Set());
  const [lastAddedStore, setLastAddedStore] = useState<{ slug: string; name: string } | null>(null);
  const [showCartBanner, setShowCartBanner] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [checkingAuth, setCheckingAuth] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  
  const [stores, setStores] = useState<MarketplaceStore[]>([]);
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);
  const [productCategories, setProductCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedProductCategory, setSelectedProductCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("recent");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [browseMode, setBrowseMode] = useState<"stores" | "products">("stores");
  const [cities, setCities] = useState<string[]>([]);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Check auth status on mount and show promo toast for guests
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);
      
      // Show promo toast for non-logged-in visitors (only once per session)
      if (!session?.user && !sessionStorage.getItem('marketplacePromoShown')) {
        sessionStorage.setItem('marketplacePromoShown', 'true');
        setTimeout(() => {
          toast({
            title: "🚀 We'd Love to Have Your Business Here!",
            description: (
              <div className="flex flex-col gap-2">
                <p>Open your GrowGlobal store for FREE and reach customers locally.</p>
                <Button
                  size="sm"
                  onClick={() => navigate('/auth?mode=signup')}
                  className="w-fit gap-1.5"
                >
                  <Rocket className="w-4 h-4" />
                  Start Your Free Store
                </Button>
              </div>
            ),
            duration: 10000,
          });
        }, 2000);
      }
    };
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Debounce search for performance
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset products when filters change
  useEffect(() => {
    setProducts([]);
    setHasMore(true);
    if (browseMode === "stores") {
      fetchStores();
    } else {
      fetchProducts(true);
    }
  }, [selectedCity, selectedCategory, selectedProductCategory, sortBy, browseMode, debouncedSearch]);

  // Fetch product categories on mount
  useEffect(() => {
    fetchProductCategories();
  }, []);

  // Infinite scroll observer
  useEffect(() => {
    if (browseMode !== "products" || loading || loadingMore || !hasMore) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          fetchProducts(false);
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [browseMode, loading, loadingMore, hasMore, products.length]);

  const fetchProductCategories = async () => {
    try {
      const { data } = await supabase
        .from("products")
        .select("category")
        .eq("is_active", true)
        .not("category", "is", null);

      if (data) {
        const uniqueCategories = [...new Set(data.map(p => p.category).filter(Boolean))] as string[];
        setProductCategories(uniqueCategories.sort());
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchStores = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("stores")
        .select("id, name, slug, description, tagline, logo_url, primary_color, city, country, niches, business_type, average_rating, total_reviews, created_at")
        .eq("is_published", true);

      if (debouncedSearch) {
        query = query.or(`name.ilike.%${debouncedSearch}%,description.ilike.%${debouncedSearch}%,tagline.ilike.%${debouncedSearch}%`);
      }

      if (selectedCity !== "all") {
        query = query.eq("city", selectedCity);
      }

      if (selectedCategory !== "all") {
        query = query.eq("business_type", selectedCategory);
      }

      switch (sortBy) {
        case "rating":
          query = query.order("average_rating", { ascending: false, nullsFirst: false });
          break;
        case "reviews":
          query = query.order("total_reviews", { ascending: false, nullsFirst: false });
          break;
        case "name":
          query = query.order("name", { ascending: true });
          break;
        default:
          query = query.order("created_at", { ascending: false });
      }

      const { data, error } = await query.limit(50);
      if (error) throw error;

      // Fetch cities
      const { data: cityData } = await supabase
        .from("stores")
        .select("city")
        .eq("is_published", true)
        .not("city", "is", null);

      if (cityData) {
        const uniqueCities = [...new Set(cityData.map(s => s.city).filter(Boolean))] as string[];
        setCities(uniqueCities.sort());
      }

      setStores((data as MarketplaceStore[]) || []);
    } catch (error) {
      console.error("Error fetching stores:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async (reset: boolean = false) => {
    if (reset) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const offset = reset ? 0 : products.length;

      let query = supabase
        .from("products")
        .select(`
          id, name, description, price, compare_at_price, images, category, store_id,
          stores!inner(name, slug, logo_url, primary_color, is_published, show_on_marketplace, average_rating, total_reviews)
        `)
        .eq("is_active", true)
        .eq("stores.is_published", true)
        .eq("stores.show_on_marketplace", true);

      if (debouncedSearch) {
        query = query.or(`name.ilike.%${debouncedSearch}%,description.ilike.%${debouncedSearch}%,category.ilike.%${debouncedSearch}%`);
      }

      if (selectedProductCategory !== "all") {
        query = query.eq("category", selectedProductCategory);
      }

      switch (sortBy) {
        case "price_low":
          query = query.order("price", { ascending: true });
          break;
        case "price_high":
          query = query.order("price", { ascending: false });
          break;
        case "name":
          query = query.order("name", { ascending: true });
          break;
        default:
          query = query.order("created_at", { ascending: false });
      }

      const { data, error } = await query.range(offset, offset + PRODUCTS_PER_PAGE - 1);
      if (error) throw error;

      const transformedProducts: MarketplaceProduct[] = (data || []).map((item: any) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        compare_at_price: item.compare_at_price,
        images: item.images,
        category: item.category,
        store_id: item.store_id,
        store_name: item.stores?.name || "Unknown Store",
        store_slug: item.stores?.slug || "",
        store_logo: item.stores?.logo_url,
        store_color: item.stores?.primary_color,
        store_rating: item.stores?.average_rating,
        store_reviews: item.stores?.total_reviews,
      }));

      if (reset) {
        setProducts(transformedProducts);
      } else {
        setProducts(prev => [...prev, ...transformedProducts]);
      }

      setHasMore(transformedProducts.length === PRODUCTS_PER_PAGE);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const detectUserLocation = () => {
    if (!navigator.geolocation) return;

    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      () => setDetectingLocation(false),
      (error) => {
        console.error("Location error:", error);
        setDetectingLocation(false);
      }
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedCity("all");
    setSelectedCategory("all");
    setSelectedProductCategory("all");
    setSortBy("recent");
  };

  const hasActiveFilters = searchQuery || selectedCity !== "all" || selectedCategory !== "all" || selectedProductCategory !== "all" || sortBy !== "recent";

  const handleProductClick = (product: MarketplaceProduct) => {
    navigate(`/${product.store_slug}/product/${product.id}`);
  };

  const handleQuickAddToCart = (e: React.MouseEvent, product: MarketplaceProduct) => {
    e.stopPropagation();
    addToCart(product.store_slug, {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images?.[0],
    });
    setAddedProducts(prev => new Set(prev).add(product.id));
    setLastAddedStore({ slug: product.store_slug, name: product.store_name });
    setShowCartBanner(true);
    toast({
      title: "Added to cart",
      description: `${product.name} added to ${product.store_name}'s cart`,
    });
    // Reset the checkmark after 2 seconds
    setTimeout(() => {
      setAddedProducts(prev => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }, 2000);
  };

  const handleViewCart = async () => {
    if (!lastAddedStore) return;
    
    setCheckingAuth(true);
    const { data: { session } } = await supabase.auth.getSession();
    setCheckingAuth(false);
    
    if (!session) {
      // Store intended destination and redirect to auth
      sessionStorage.setItem('checkoutRedirect', `/${lastAddedStore.slug}/checkout`);
      toast({
        title: "Sign in required",
        description: "Please sign in to complete your purchase",
      });
      navigate('/auth');
    } else {
      navigate(`/${lastAddedStore.slug}/checkout`);
    }
  };

  const getTotalCartItems = () => {
    return Object.values(cartItems).reduce((total, items) => 
      total + items.reduce((sum, item) => sum + item.quantity, 0), 0
    );
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return "bg-green-500";
    if (rating >= 3) return "bg-yellow-500";
    return "bg-orange-500";
  };

  const FilterContent = () => (
    <div className="space-y-6">
      {browseMode === "stores" && (
        <>
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Location</label>
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger>
                <SelectValue placeholder="All locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All locations</SelectItem>
                {cities.map((city) => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="sm"
              onClick={detectUserLocation}
              disabled={detectingLocation}
              className="mt-2 text-primary"
            >
              {detectingLocation ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Navigation className="w-4 h-4 mr-2" />
              )}
              Use my location
            </Button>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Store Category</label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                {BUSINESS_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {browseMode === "products" && (
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">Product Category</label>
          <Select value={selectedProductCategory} onValueChange={setSelectedProductCategory}>
            <SelectTrigger>
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {productCategories.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div>
        <label className="text-sm font-medium text-foreground mb-2 block">Sort by</label>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger>
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {(browseMode === "products" ? PRODUCT_SORT_OPTIONS : SORT_OPTIONS).map((option) => (
              <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasActiveFilters && (
        <Button variant="outline" onClick={clearFilters} className="w-full">
          <X className="w-4 h-4 mr-2" />
          Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-muted">
      {/* Sticky Cart Banner */}
      <AnimatePresence>
        {showCartBanner && lastAddedStore && getTotalCartItems() > 0 && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-0 left-0 right-0 z-50 bg-primary text-primary-foreground shadow-lg"
          >
            <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary-foreground/20 rounded-full flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-medium text-sm">
                    {getTotalCartItems()} item{getTotalCartItems() > 1 ? 's' : ''} in cart
                  </p>
                  <p className="text-xs text-primary-foreground/80">
                    From {lastAddedStore.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCartBanner(false)}
                  className="text-primary-foreground hover:bg-primary-foreground/20"
                >
                  <X className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  onClick={handleViewCart}
                  disabled={checkingAuth}
                  className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 gap-1.5"
                >
                  {checkingAuth ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : user ? (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      Checkout
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      Sign in & Checkout
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className={`sticky z-40 bg-card border-b border-border transition-all ${showCartBanner && lastAddedStore && getTotalCartItems() > 0 ? 'top-[60px]' : 'top-0'}`}>
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Home</span>
                </Link>
              </Button>
              <div className="h-6 w-px bg-border hidden sm:block" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-display font-semibold text-foreground">Locate Locally</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Tabs value={browseMode} onValueChange={(v) => setBrowseMode(v as "stores" | "products")}>
                <TabsList className="h-9">
                  <TabsTrigger value="stores" className="gap-1.5 text-xs px-3">
                    <Store className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Stores</span>
                  </TabsTrigger>
                  <TabsTrigger value="products" className="gap-1.5 text-xs px-3">
                    <Package className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Products</span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="hidden md:flex items-center gap-1 border rounded-lg p-1">
                <Button
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-4 flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={browseMode === "products" ? "Search products..." : "Search stores, categories..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="md:hidden">
                  <Filter className="w-4 h-4" />
                  {hasActiveFilters && <span className="ml-1 w-2 h-2 bg-primary rounded-full" />}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterContent />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden md:block w-64 shrink-0">
            <div className="sticky top-32 bg-card rounded-xl border border-border p-4">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Filters
              </h3>
              <FilterContent />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                {loading ? "Loading..." : browseMode === "stores" 
                  ? `${stores.length} stores found`
                  : `${products.length} products found`
                }
              </p>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-primary">
                  Clear filters
                </Button>
              )}
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : browseMode === "stores" ? (
              // Stores Grid
              stores.length === 0 ? (
                <div className="text-center py-20">
                  <Store className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No stores found</h3>
                  <p className="text-muted-foreground mb-4">Try adjusting your filters or search query</p>
                  <Button onClick={clearFilters}>Clear all filters</Button>
                </div>
              ) : (
                <div className={viewMode === "grid" 
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                  : "space-y-4"
                }>
                  {stores.map((store) => (
                    <Link key={store.id} to={`/${store.slug}`}>
                      <Card className={`hover:shadow-lg transition-all hover:border-primary/50 ${viewMode === "list" ? "flex flex-row" : ""}`}>
                        <CardContent className={`p-4 ${viewMode === "list" ? "flex gap-4 items-center w-full" : ""}`}>
                          <div className={viewMode === "list" ? "shrink-0" : "mb-4"}>
                            {store.logo_url ? (
                              <img
                                src={store.logo_url}
                                alt={store.name}
                                className={`rounded-xl object-cover ${viewMode === "list" ? "w-16 h-16" : "w-full h-32"}`}
                                style={{ backgroundColor: store.primary_color || "#8B5CF6" }}
                                loading="lazy"
                              />
                            ) : (
                              <div
                                className={`rounded-xl flex items-center justify-center ${viewMode === "list" ? "w-16 h-16" : "w-full h-32"}`}
                                style={{ backgroundColor: store.primary_color || "#8B5CF6" }}
                              >
                                <Store className={`text-white ${viewMode === "list" ? "w-8 h-8" : "w-12 h-12"}`} />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-foreground truncate">{store.name}</h3>
                            {store.tagline && <p className="text-sm text-muted-foreground truncate">{store.tagline}</p>}
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              {store.city && (
                                <Badge variant="secondary" className="text-xs">
                                  <MapPin className="w-3 h-3 mr-1" />{store.city}
                                </Badge>
                              )}
                              {store.business_type && (
                                <Badge variant="outline" className="text-xs">
                                  {BUSINESS_TYPES.find(t => t.value === store.business_type)?.label || store.business_type}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              {(store.average_rating ?? 0) > 0 ? (
                                <>
                                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                  <span className="text-sm font-medium">{(store.average_rating ?? 0).toFixed(1)}</span>
                                  <span className="text-xs text-muted-foreground">({store.total_reviews} reviews)</span>
                                </>
                              ) : (
                                <span className="text-xs text-muted-foreground">No reviews yet</span>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )
            ) : (
              // Products Grid with Infinite Scroll
              <>
                {products.length === 0 && !loading ? (
                  <div className="text-center py-20">
                    <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">No products found</h3>
                    <p className="text-muted-foreground mb-4">Try adjusting your search query</p>
                    <Button onClick={clearFilters}>Clear all filters</Button>
                  </div>
                ) : (
                  <>
                    <div className={viewMode === "grid" 
                      ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
                      : "space-y-4"
                    }>
                      {products.map((product) => (
                        <Card 
                          key={product.id} 
                          className={`hover:shadow-lg transition-all hover:border-primary/50 cursor-pointer group ${viewMode === "list" ? "flex flex-row" : ""}`}
                          onClick={() => handleProductClick(product)}
                        >
                          <CardContent className={`p-3 ${viewMode === "list" ? "flex gap-4 items-center w-full" : ""}`}>
                            <div className={`relative ${viewMode === "list" ? "shrink-0" : "mb-3"}`}>
                              {product.images?.[0] ? (
                                <img
                                  src={product.images[0]}
                                  alt={product.name}
                                  className={`rounded-lg object-cover ${viewMode === "list" ? "w-20 h-20" : "w-full aspect-square"}`}
                                  loading="lazy"
                                />
                              ) : (
                                <div className={`rounded-lg bg-muted flex items-center justify-center ${viewMode === "list" ? "w-20 h-20" : "w-full aspect-square"}`}>
                                  <Package className="w-8 h-8 text-muted-foreground" />
                                </div>
                              )}
                              {/* Quick Add Button on image */}
                              <Button
                                size="icon"
                                variant={addedProducts.has(product.id) ? "default" : "secondary"}
                                className={`absolute bottom-2 right-2 h-8 w-8 rounded-full shadow-lg transition-all ${
                                  addedProducts.has(product.id) 
                                    ? "bg-green-500 hover:bg-green-600" 
                                    : "opacity-0 group-hover:opacity-100"
                                }`}
                                onClick={(e) => handleQuickAddToCart(e, product)}
                              >
                                {addedProducts.has(product.id) ? (
                                  <Check className="w-4 h-4" />
                                ) : (
                                  <Plus className="w-4 h-4" />
                                )}
                              </Button>
                            </div>

                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-foreground text-sm truncate group-hover:text-primary transition-colors">
                                {product.name}
                              </h3>
                              
                              <div className="flex items-center gap-1.5 mt-1">
                                {product.store_logo ? (
                                  <img src={product.store_logo} alt="" className="w-4 h-4 rounded-full object-cover" loading="lazy" />
                                ) : (
                                  <div 
                                    className="w-4 h-4 rounded-full flex items-center justify-center"
                                    style={{ backgroundColor: product.store_color || "#8B5CF6" }}
                                  >
                                    <Store className="w-2.5 h-2.5 text-white" />
                                  </div>
                                )}
                                <span className="text-xs text-muted-foreground truncate">{product.store_name}</span>
                              </div>

                              {/* Store Rating Meter */}
                              {(product.store_rating ?? 0) > 0 && (
                                <div className="mt-1.5 flex items-center gap-2">
                                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div 
                                      className={`h-full ${getRatingColor(product.store_rating ?? 0)} transition-all`}
                                      style={{ width: `${((product.store_rating ?? 0) / 5) * 100}%` }}
                                    />
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                    <span className="text-xs font-medium">{(product.store_rating ?? 0).toFixed(1)}</span>
                                  </div>
                                </div>
                              )}

                              {product.category && (
                                <Badge variant="outline" className="text-xs mt-1.5">{product.category}</Badge>
                              )}

                              <div className="flex items-center gap-2 mt-2">
                                <span className="font-semibold text-foreground">{formatPrice(product.price)}</span>
                                {product.compare_at_price && product.compare_at_price > product.price && (
                                  <span className="text-xs text-muted-foreground line-through">
                                    {formatPrice(product.compare_at_price)}
                                  </span>
                                )}
                              </div>

                              <Button 
                                size="sm" 
                                className="w-full mt-2 gap-1.5"
                                onClick={(e) => handleQuickAddToCart(e, product)}
                              >
                                {addedProducts.has(product.id) ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    Added to Cart
                                  </>
                                ) : (
                                  <>
                                    <ShoppingCart className="w-3.5 h-3.5" />
                                    Add to Cart
                                  </>
                                )}
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    {/* Infinite Scroll Trigger */}
                    <div ref={loadMoreRef} className="py-8 flex justify-center">
                      {loadingMore && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span className="text-sm">Loading more products...</span>
                        </div>
                      )}
                      {!hasMore && products.length > 0 && (
                        <p className="text-sm text-muted-foreground">You've seen all products</p>
                      )}
                    </div>
                  </>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Marketplace;