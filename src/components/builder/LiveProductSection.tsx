import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ShoppingBag } from "lucide-react";

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[] | null;
}

interface LiveProductSectionProps {
  title?: string;
  limit?: number;
  category?: string;
}

export const LiveProductSection = ({ 
  title = "Featured Products", 
  limit = 3,
  category 
}: LiveProductSectionProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get user's store
      const { data: store } = await supabase
        .from("stores")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!store) {
        setLoading(false);
        return;
      }

      let query = supabase
        .from("products")
        .select("id, name, price, images")
        .eq("store_id", store.id)
        .eq("is_active", true)
        .limit(limit);

      if (category && category !== "all") {
        query = query.eq("category", category);
      }

      const { data, error } = await query;

      if (!error && data) {
        setProducts(data);
      }
      setLoading(false);
    };

    fetchProducts();
  }, [limit, category]);

  if (loading) {
    return (
      <div>
        <h3 className="text-xl font-semibold text-foreground mb-4">{title}</h3>
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-secondary rounded-lg aspect-square animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div>
        <h3 className="text-xl font-semibold text-foreground mb-4">{title}</h3>
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-secondary rounded-lg aspect-square flex items-center justify-center"
            >
              <ShoppingBag className="w-8 h-8 text-muted-foreground" />
            </div>
          ))}
        </div>
        <p className="text-center text-muted-foreground text-sm mt-4">
          Add products to see them here
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-xl font-semibold text-foreground mb-4">{title}</h3>
      <div className="grid grid-cols-3 gap-4">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-secondary rounded-lg overflow-hidden hover:shadow-soft transition-all cursor-pointer group"
          >
            <div className="aspect-square relative overflow-hidden">
              {product.images && product.images[0] ? (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-secondary">
                  <ShoppingBag className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="p-3">
              <p className="font-medium text-foreground text-sm truncate">
                {product.name}
              </p>
              <p className="text-primary font-semibold text-sm">
                ${product.price.toFixed(2)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};