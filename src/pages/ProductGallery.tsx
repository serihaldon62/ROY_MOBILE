import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Search,
  Grid3X3,
  LayoutGrid,
  Package,
  X,
  SlidersHorizontal,
  Loader2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[] | null;
  inventory_quantity: number;
  is_active: boolean | null;
  category: string | null;
  created_at: string;
}

const categories = [
  "electronics",
  "clothing",
  "home & garden",
  "sports",
  "beauty",
  "toys",
  "food",
  "other",
  "uncategorized",
];

const PRODUCTS_PER_PAGE = 20;

const ProductGallery = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [sortBy, setSortBy] = useState("newest");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [gridSize, setGridSize] = useState<"small" | "large">("large");
  const [storeId, setStoreId] = useState<string | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetchInitialProducts();
  }, []);

  // Infinite scroll observer
  useEffect(() => {
    if (loading || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          loadMoreProducts();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    observerRef.current = observer;

    return () => observer.disconnect();
  }, [loading, hasMore, loadingMore, products.length]);

  const fetchInitialProducts = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        navigate("/auth");
        return;
      }

      // First get the store
      const { data: store } = await supabase
        .from("stores")
        .select("id")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (!store) {
        setLoading(false);
        return;
      }

      setStoreId(store.id);

      // Fetch first batch of products
      const { data: productsData, error } = await supabase
        .from("products")
        .select("id, name, description, price, compare_at_price, images, inventory_quantity, is_active, category, created_at")
        .eq("store_id", store.id)
        .order("created_at", { ascending: false })
        .range(0, PRODUCTS_PER_PAGE - 1);

      if (error) throw error;

      setProducts(productsData || []);
      setHasMore((productsData?.length || 0) === PRODUCTS_PER_PAGE);

      // Get max price for filter
      const { data: maxPriceData } = await supabase
        .from("products")
        .select("price")
        .eq("store_id", store.id)
        .order("price", { ascending: false })
        .limit(1)
        .single();

      if (maxPriceData) {
        const max = Math.ceil(maxPriceData.price / 100) * 100 || 1000;
        setMaxPrice(max);
        setPriceRange([0, max]);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error loading products",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const loadMoreProducts = useCallback(async () => {
    if (!storeId || loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      const { data: productsData, error } = await supabase
        .from("products")
        .select("id, name, description, price, compare_at_price, images, inventory_quantity, is_active, category, created_at")
        .eq("store_id", storeId)
        .order("created_at", { ascending: false })
        .range(products.length, products.length + PRODUCTS_PER_PAGE - 1);

      if (error) throw error;

      if (productsData && productsData.length > 0) {
        setProducts((prev) => [...prev, ...productsData]);
        setHasMore(productsData.length === PRODUCTS_PER_PAGE);
      } else {
        setHasMore(false);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error loading more products",
        description: error.message,
      });
    } finally {
      setLoadingMore(false);
    }
  }, [storeId, products.length, loadingMore, hasMore, toast]);

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setPriceRange([0, maxPrice]);
    setInStockOnly(false);
    setSortBy("newest");
  };

  const filteredProducts = products
    .filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(p.category || "uncategorized");
      const matchesPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
      const matchesStock = !inStockOnly || p.inventory_quantity > 0;

      return matchesSearch && matchesCategory && matchesPrice && matchesStock;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "oldest":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "price-high":
          return b.price - a.price;
        case "price-low":
          return a.price - b.price;
        case "name-az":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

  const activeFiltersCount =
    selectedCategories.length +
    (priceRange[0] > 0 || priceRange[1] < maxPrice ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const handleProductClick = (productId: string) => {
    navigate(`/products/${productId}/edit`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => navigate("/products")}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="h-6 w-px bg-border" />
              <h1 className="font-display text-xl font-semibold text-foreground">
                Product Gallery
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {filteredProducts.length} products
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="relative">
                  <SlidersHorizontal className="w-4 h-4 mr-2" />
                  Filters
                  {activeFiltersCount > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-2 bg-primary text-primary-foreground"
                    >
                      {activeFiltersCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="w-[320px]">
                <SheetHeader>
                  <SheetTitle className="flex items-center justify-between">
                    Filters
                    {activeFiltersCount > 0 && (
                      <Button variant="ghost" size="sm" onClick={clearFilters}>
                        Clear all
                      </Button>
                    )}
                  </SheetTitle>
                </SheetHeader>

                <div className="mt-6 space-y-6">
                  {/* Categories */}
                  <div>
                    <h3 className="font-medium text-foreground mb-3">Categories</h3>
                    <div className="space-y-2">
                      {categories.map((category) => (
                        <div key={category} className="flex items-center gap-2">
                          <Checkbox
                            id={category}
                            checked={selectedCategories.includes(category)}
                            onCheckedChange={() => toggleCategory(category)}
                          />
                          <Label
                            htmlFor={category}
                            className="text-sm capitalize cursor-pointer"
                          >
                            {category}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Price Range */}
                  <div>
                    <h3 className="font-medium text-foreground mb-3">Price Range</h3>
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      min={0}
                      max={maxPrice}
                      step={10}
                      className="mb-2"
                    />
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>${priceRange[0]}</span>
                      <span>${priceRange[1]}</span>
                    </div>
                  </div>

                  {/* In Stock Only */}
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="in-stock"
                      checked={inStockOnly}
                      onCheckedChange={(checked) => setInStockOnly(checked as boolean)}
                    />
                    <Label htmlFor="in-stock" className="cursor-pointer">
                      In stock only
                    </Label>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="oldest">Oldest</SelectItem>
                <SelectItem value="price-high">Price: High-Low</SelectItem>
                <SelectItem value="price-low">Price: Low-High</SelectItem>
                <SelectItem value="name-az">Name: A-Z</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
              <button
                onClick={() => setGridSize("large")}
                className={`p-2 rounded-md transition-colors ${
                  gridSize === "large"
                    ? "bg-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setGridSize("small")}
                className={`p-2 rounded-md transition-colors ${
                  gridSize === "small"
                    ? "bg-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Filters */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-4">
              {selectedCategories.map((cat) => (
                <Badge
                  key={cat}
                  variant="secondary"
                  className="capitalize cursor-pointer hover:bg-destructive/20"
                  onClick={() => toggleCategory(cat)}
                >
                  {cat}
                  <X className="w-3 h-3 ml-1" />
                </Badge>
              ))}
              {(priceRange[0] > 0 || priceRange[1] < maxPrice) && (
                <Badge
                  variant="secondary"
                  className="cursor-pointer hover:bg-destructive/20"
                  onClick={() => setPriceRange([0, maxPrice])}
                >
                  ${priceRange[0]} - ${priceRange[1]}
                  <X className="w-3 h-3 ml-1" />
                </Badge>
              )}
              {inStockOnly && (
                <Badge
                  variant="secondary"
                  className="cursor-pointer hover:bg-destructive/20"
                  onClick={() => setInStockOnly(false)}
                >
                  In stock
                  <X className="w-3 h-3 ml-1" />
                </Badge>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        {loading ? (
          <div
            className={`grid gap-6 ${
              gridSize === "large"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
            }`}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="bg-card rounded-xl border border-border overflow-hidden animate-pulse"
              >
                <div className="aspect-square bg-secondary" />
                <div className="p-4">
                  <div className="h-4 bg-secondary rounded mb-2" />
                  <div className="h-3 bg-secondary rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Package className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">No products found</h2>
            <p className="text-muted-foreground mb-6">
              {products.length === 0
                ? "Add some products to see them here"
                : "Try adjusting your filters"}
            </p>
            {activeFiltersCount > 0 && (
              <Button variant="outline" onClick={clearFilters}>
                Clear all filters
              </Button>
            )}
          </div>
        ) : (
          <>
            <div
              className={`grid gap-6 ${
                gridSize === "large"
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
              }`}
            >
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => handleProductClick(product.id)}
                  className="bg-card rounded-xl border border-border overflow-hidden hover:shadow-card transition-all duration-200 group cursor-pointer"
                >
                  <div className="aspect-square bg-secondary relative overflow-hidden">
                    {product.images && product.images[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-12 h-12 text-muted-foreground" />
                      </div>
                    )}
                    {product.compare_at_price && product.compare_at_price > product.price && (
                      <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground">
                        Sale
                      </Badge>
                    )}
                    {product.inventory_quantity === 0 && (
                      <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                        <span className="text-sm font-medium text-muted-foreground">
                          Out of stock
                        </span>
                      </div>
                    )}
                  </div>
                  <div className={`p-4 ${gridSize === "small" ? "p-3" : ""}`}>
                    <p className="text-xs text-muted-foreground capitalize mb-1">
                      {product.category || "Uncategorized"}
                    </p>
                    <h3
                      className={`font-semibold text-foreground truncate ${
                        gridSize === "small" ? "text-sm" : ""
                      }`}
                    >
                      {product.name}
                    </h3>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span
                        className={`font-bold text-primary ${
                          gridSize === "small" ? "text-sm" : "text-lg"
                        }`}
                      >
                        ${product.price.toFixed(2)}
                      </span>
                      {product.compare_at_price && (
                        <span className="text-xs text-muted-foreground line-through">
                          ${product.compare_at_price.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Infinite scroll trigger */}
            <div ref={loadMoreRef} className="py-8 flex justify-center">
              {loadingMore && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Loading more products...</span>
                </div>
              )}
              {!hasMore && products.length > PRODUCTS_PER_PAGE && (
                <p className="text-sm text-muted-foreground">
                  You've seen all {products.length} products
                </p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default ProductGallery;
