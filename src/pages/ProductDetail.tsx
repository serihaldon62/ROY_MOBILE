import { useState, useEffect } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { ShoppingCart, ArrowLeft, MessageCircle, Plus, Minus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";
import { ProductAIChat } from "@/components/product/ProductAIChat";

interface Store {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  primary_color: string | null;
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
  store_id: string;
}

const ProductDetail = () => {
  const { slug, productId } = useParams<{ slug: string; productId: string }>();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get("preview") === "true";
  const [store, setStore] = useState<Store | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [sellerWhatsApp, setSellerWhatsApp] = useState<string | null>(null);

  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    const fetchProductData = async () => {
      if (!slug || !productId) {
        setLoading(false);
        return;
      }

      try {
        // Fetch store
        const { data: storeData, error: storeError } = await supabase
          .from("stores")
          .select("id, name, slug, logo_url, primary_color, user_id")
          .eq("slug", slug)
          .maybeSingle();

        if (storeError || !storeData) {
          setLoading(false);
          return;
        }

        if (!isPreview && !storeData) {
          setLoading(false);
          return;
        }

        setStore(storeData);

        // Fetch seller's WhatsApp
        const { data: settingsData } = await supabase
          .from("user_settings")
          .select("whatsapp_phone_number")
          .eq("user_id", storeData.user_id)
          .maybeSingle();

        if (settingsData?.whatsapp_phone_number) {
          setSellerWhatsApp(settingsData.whatsapp_phone_number);
        }

        // Fetch product
        const { data: productData, error: productError } = await supabase
          .from("products")
          .select("*")
          .eq("id", productId)
          .eq("store_id", storeData.id)
          .eq("is_active", true)
          .maybeSingle();

        if (productError || !productData) {
          setLoading(false);
          return;
        }

        setProduct(productData);

        // Fetch similar products (same category, excluding current product)
        const { data: similarData } = await supabase
          .from("products")
          .select("*")
          .eq("store_id", storeData.id)
          .eq("is_active", true)
          .neq("id", productId)
          .limit(8);

        // Prioritize same category
        const sameCat = similarData?.filter(p => p.category === productData.category) || [];
        const otherCat = similarData?.filter(p => p.category !== productData.category) || [];
        setSimilarProducts([...sameCat, ...otherCat].slice(0, 6));

      } catch (error) {
        console.error("[ProductDetail] Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductData();
  }, [slug, productId, isPreview]);

  const handleAddToCart = () => {
    if (!slug || !product) return;
    for (let i = 0; i < quantity; i++) {
      addItem(slug, {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images?.[0],
      });
    }
    toast.success(`Added ${quantity} × ${product.name} to cart`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    window.location.href = `/${slug}/checkout`;
  };

  const handleEnquire = () => {
    if (!product || !store) return;
    const phone = sellerWhatsApp?.replace(/\D/g, "") || "";
    const message = encodeURIComponent(
      `Hi! I'm interested in "${product.name}" priced at $${product.price.toFixed(2)} from ${store.name}. Could you please share more details?`
    );
    const whatsappUrl = phone
      ? `https://wa.me/${phone}?text=${message}`
      : `https://wa.me/?text=${message}`;
    window.open(whatsappUrl, "_blank");
  };

  const primaryColor = store?.primary_color || "#10B981";
  const images = product?.images || [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary/30">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!store || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Product Not Found</h1>
          <p className="text-muted-foreground mb-4">This product doesn't exist or isn't available.</p>
          <Button asChild>
            <Link to={`/${slug}${isPreview ? "?preview=true" : ""}`}>Back to Store</Link>
          </Button>
        </div>
      </div>
    );
  }

  const discount = product.compare_at_price && product.compare_at_price > product.price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : null;

  return (
    <>
      <Helmet>
        <title>{product.name} | {store.name}</title>
        <meta name="description" content={product.description || `Buy ${product.name} at ${store.name}`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-14">
              <Link
                to={`/${slug}${isPreview ? "?preview=true" : ""}`}
                className="flex items-center gap-2 text-foreground hover:text-muted-foreground transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">{store.name}</span>
              </Link>
              <Link
                to={`/${slug}/checkout`}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6">
          {/* Product Section */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Images */}
            <div className="space-y-4">
              <div className="aspect-square relative bg-secondary rounded-xl overflow-hidden">
                {images.length > 0 ? (
                  <img
                    src={images[selectedImageIndex]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ShoppingCart className="w-16 h-16 text-muted-foreground" />
                  </div>
                )}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setSelectedImageIndex((i) => (i === 0 ? images.length - 1 : i - 1))}
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-background/80 rounded-full hover:bg-background transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setSelectedImageIndex((i) => (i === images.length - 1 ? 0 : i + 1))}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-background/80 rounded-full hover:bg-background transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
                {discount && (
                  <span
                    className="absolute top-3 left-3 px-2 py-1 text-xs font-semibold rounded-full text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {discount}% OFF
                  </span>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                        selectedImageIndex === idx ? "border-primary" : "border-transparent"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              {product.category && (
                <span className="text-sm text-muted-foreground">{product.category}</span>
              )}
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">{product.name}</h1>

              {/* Price */}
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold" style={{ color: primaryColor }}>
                  ${product.price.toFixed(2)}
                </span>
                {product.compare_at_price && product.compare_at_price > product.price && (
                  <span className="text-lg text-muted-foreground line-through">
                    ${product.compare_at_price.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <div className="prose prose-sm max-w-none text-muted-foreground">
                  <p className="whitespace-pre-wrap">{product.description}</p>
                </div>
              )}

              {/* Stock */}
              <p className={`text-sm ${product.inventory_quantity > 0 ? "text-green-600" : "text-destructive"}`}>
                {product.inventory_quantity > 0
                  ? `In Stock (${product.inventory_quantity} available)`
                  : "Out of Stock"}
              </p>

              {/* Quantity Selector */}
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">Quantity</span>
                <div className="flex items-center border border-border rounded-lg">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 hover:bg-secondary transition-colors"
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.inventory_quantity, q + 1))}
                    className="p-2 hover:bg-secondary transition-colors"
                    disabled={quantity >= product.inventory_quantity}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  className="flex-1 text-white"
                  style={{ backgroundColor: primaryColor }}
                  onClick={handleBuyNow}
                  disabled={product.inventory_quantity === 0}
                >
                  Buy Now
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="flex-1"
                  onClick={handleAddToCart}
                  disabled={product.inventory_quantity === 0}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add to Cart
                </Button>
              </div>

              {/* Enquire Button */}
              <Button
                size="lg"
                variant="secondary"
                className="w-full"
                onClick={handleEnquire}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Enquire on WhatsApp
              </Button>

              {/* AI Chat Section */}
              <ProductAIChat
                productContext={{
                  name: product.name,
                  description: product.description,
                  price: product.price,
                  category: product.category,
                  storeName: store.name,
                }}
                primaryColor={primaryColor}
              />
            </div>
          </div>

          {/* Similar Products */}
          {similarProducts.length > 0 && (
            <section className="border-t border-border pt-8">
              <h2 className="text-xl font-bold text-foreground mb-6">You May Also Like</h2>
              <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 snap-x snap-mandatory">
                {similarProducts.map((item) => (
                  <Link
                    key={item.id}
                    to={`/${slug}/product/${item.id}${isPreview ? "?preview=true" : ""}`}
                    className="flex-shrink-0 w-40 sm:w-48 snap-start"
                  >
                    <div className="aspect-square bg-secondary rounded-lg overflow-hidden mb-2">
                      {item.images?.[0] ? (
                        <img
                          src={item.images[0]}
                          alt={item.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingCart className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <h3 className="text-sm font-medium text-foreground line-clamp-2">{item.name}</h3>
                    <p className="text-sm font-semibold" style={{ color: primaryColor }}>
                      ${item.price.toFixed(2)}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </>
  );
};

export default ProductDetail;
