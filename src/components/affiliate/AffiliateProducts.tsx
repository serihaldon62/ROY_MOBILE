import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAffiliate } from "@/hooks/useAffiliate";
import { Link, Copy, ExternalLink, Search } from "lucide-react";

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[];
  store_id: string;
  description: string | null;
  category: string | null;
}

export function AffiliateProducts() {
  const { affiliate, links, generateLink } = useAffiliate();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching products:", error);
      } else {
        setProducts(data || []);
      }
      setIsLoading(false);
    };

    fetchProducts();
  }, []);

  const getAffiliateLink = (productId: string) => {
    const link = links.find(l => l.product_id === productId);
    if (link) {
      return `${window.location.origin}/p/${productId}?ref=${link.link_code}`;
    }
    return null;
  };

  const handleCopyLink = (productId: string) => {
    const link = getAffiliateLink(productId);
    if (link) {
      navigator.clipboard.writeText(link);
      toast.success("Link copied to clipboard!");
    }
  };

  const handleGenerateLink = async (productId: string) => {
    await generateLink(productId);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (product.category && product.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Browse Products</h2>
          <p className="text-muted-foreground">Generate affiliate links for products you want to promote</p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No products found matching your search.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProducts.map((product) => {
            const existingLink = getAffiliateLink(product.id);
            const linkData = links.find(l => l.product_id === product.id);

            return (
              <Card key={product.id} className="overflow-hidden">
                <div className="aspect-square bg-muted relative">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      No image
                    </div>
                  )}
                  {linkData && (
                    <Badge className="absolute top-2 right-2" variant="secondary">
                      {linkData.clicks} clicks
                    </Badge>
                  )}
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base line-clamp-1">{product.name}</CardTitle>
                  <CardDescription className="flex items-center justify-between">
                    <span>₹{product.price.toFixed(2)}</span>
                    {product.category && (
                      <Badge variant="outline" className="text-xs">{product.category}</Badge>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {existingLink ? (
                    <>
                      <div className="flex items-center gap-2">
                        <Input
                          value={existingLink}
                          readOnly
                          className="text-xs h-8"
                        />
                        <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => handleCopyLink(product.id)}>
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="flex-1"
                          onClick={() => window.open(existingLink, "_blank")}
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Preview
                        </Button>
                      </div>
                    </>
                  ) : (
                    <Button
                      className="w-full"
                      size="sm"
                      onClick={() => handleGenerateLink(product.id)}
                    >
                      <Link className="w-3 h-3 mr-1" />
                      Generate Link
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
