import { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { CheckCircle, Package, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Helmet } from "react-helmet-async";

interface Store {
  name: string;
  slug: string;
  primary_color: string | null;
}

const OrderConfirmation = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("order");
  const [store, setStore] = useState<Store | null>(null);

  useEffect(() => {
    const fetchStore = async () => {
      if (!slug) return;
      const { data } = await supabase
        .from("stores")
        .select("name, slug, primary_color")
        .eq("slug", slug)
        .maybeSingle();
      setStore(data);
    };
    fetchStore();
  }, [slug]);

  const primaryColor = store?.primary_color || "#10B981";

  return (
    <>
      <Helmet>
        <title>Order Confirmed | {store?.name || "Store"}</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div 
            className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{ backgroundColor: `${primaryColor}20` }}
          >
            <CheckCircle className="w-10 h-10" style={{ color: primaryColor }} />
          </div>

          <h1 className="text-3xl font-display font-bold text-foreground mb-2">
            Order Confirmed!
          </h1>
          <p className="text-muted-foreground mb-6">
            Thank you for your order. We'll send you a confirmation email shortly.
          </p>

          {orderId && (
            <div className="bg-secondary rounded-lg p-4 mb-6">
              <p className="text-sm text-muted-foreground mb-1">Order ID</p>
              <p className="font-mono text-sm font-medium">{orderId}</p>
            </div>
          )}

          <div className="flex items-center justify-center gap-4 p-4 bg-muted rounded-lg mb-8">
            <Package className="w-6 h-6 text-muted-foreground" />
            <div className="text-left">
              <p className="font-medium text-sm">What's next?</p>
              <p className="text-sm text-muted-foreground">
                You'll receive an email with tracking details once your order ships.
              </p>
            </div>
          </div>

          <Button 
            asChild 
            className="text-white"
            style={{ backgroundColor: primaryColor }}
          >
            <Link to={`/store/${slug}`}>
              Continue Shopping
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </>
  );
};

export default OrderConfirmation;
