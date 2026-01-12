import { useState, useEffect } from "react";
import { useParams, useNavigate, Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, CreditCard, Lock, ShoppingBag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supabase } from "@/integrations/supabase/client";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { Helmet } from "react-helmet-async";

interface Store {
  id: string;
  name: string;
  slug: string;
  primary_color: string | null;
  stripe_connected: boolean | null;
  cod_enabled: boolean | null;
  user_id: string;
  use_platform_payments: boolean | null;
}

interface UserSettings {
  stripe_publishable_key: string | null;
  stripe_secret_key: string | null;
  preferred_payment_gateway: string | null;
}

const Checkout = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [store, setStore] = useState<Store | null>(null);
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "cod">("stripe");
  const [affiliateData, setAffiliateData] = useState<{ affiliateId: string | null; linkId: string | null }>({ affiliateId: null, linkId: null });
  
  // Select stable state references to avoid infinite re-renders
  const storeSlug = slug || "";
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  // Derive cart values from stable state
  const cartItems = items[storeSlug] || [];
  const cartTotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  // Check for affiliate referral from localStorage (set when user clicks affiliate link)
  useEffect(() => {
    const storedRef = localStorage.getItem("affiliate_ref");
    if (storedRef) {
      // Parse the affiliate link code
      const fetchAffiliateData = async () => {
        const { data } = await supabase
          .from("affiliate_links")
          .select("id, affiliate_id")
          .eq("link_code", storedRef)
          .single();
        
        if (data) {
          setAffiliateData({ affiliateId: data.affiliate_id, linkId: data.id });
        }
      };
      fetchAffiliateData();
    }
  }, []);

  useEffect(() => {
    const fetchStore = async () => {
      if (!slug) return;

      const { data: storeData } = await supabase
        .from("stores")
        .select("id, name, slug, primary_color, stripe_connected, cod_enabled, user_id, use_platform_payments")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();

      setStore(storeData);

      // Fetch store owner's payment settings
      if (storeData) {
        const { data: settingsData } = await supabase
          .from("user_settings")
          .select("stripe_publishable_key, stripe_secret_key, preferred_payment_gateway")
          .eq("user_id", storeData.user_id)
          .maybeSingle();

        setUserSettings(settingsData);
        
        // Set default payment method based on available options
        // Platform payments or merchant's own Stripe
        const hasMerchantStripe = settingsData?.stripe_publishable_key && settingsData?.stripe_secret_key;
        if (storeData.use_platform_payments || hasMerchantStripe) {
          setPaymentMethod("stripe");
        } else if (storeData.cod_enabled) {
          setPaymentMethod("cod");
        }
      }

      setLoading(false);
    };

    fetchStore();
  }, [slug]);

  // Platform payments OR merchant's own Stripe
  const hasStripe = store?.use_platform_payments || (userSettings?.stripe_publishable_key && userSettings?.stripe_secret_key);
  const hasCOD = store?.cod_enabled;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store || cartItems.length === 0) return;

    setSubmitting(true);

    try {
      // Create order
      const orderItems = cartItems.map((item) => ({
        product_id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      }));

      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          store_id: store.id,
          customer_name: formData.name,
          customer_email: formData.email,
          customer_phone: formData.phone,
          shipping_address: {
            address: formData.address,
            city: formData.city,
            state: formData.state,
            pincode: formData.pincode,
          },
          items: orderItems,
          subtotal: cartTotal,
          total: cartTotal,
          status: "pending",
          payment_status: paymentMethod === "cod" ? "pending" : "pending",
          affiliate_id: affiliateData.affiliateId,
          affiliate_link_id: affiliateData.linkId,
        })
        .select()
        .single();

      if (error) throw error;

      // If affiliate order, create commission record
      if (affiliateData.affiliateId && affiliateData.linkId) {
        // Get affiliate's commission rate
        const { data: affiliateInfo } = await supabase
          .from("affiliates")
          .select("commission_rate")
          .eq("id", affiliateData.affiliateId)
          .single();

        const commissionRate = affiliateInfo?.commission_rate || 10;
        const commissionAmount = (cartTotal * commissionRate) / 100;

        await supabase.from("affiliate_commissions").insert({
          affiliate_id: affiliateData.affiliateId,
          order_id: order.id,
          affiliate_link_id: affiliateData.linkId,
          order_total: cartTotal,
          commission_rate: commissionRate,
          commission_amount: commissionAmount,
          status: "pending",
        });

        // Update affiliate stats
        await supabase
          .from("affiliates")
          .update({
            total_orders: (await supabase.from("affiliates").select("total_orders").eq("id", affiliateData.affiliateId).single()).data?.total_orders + 1 || 1,
            total_earnings: (await supabase.from("affiliates").select("total_earnings").eq("id", affiliateData.affiliateId).single()).data?.total_earnings + commissionAmount || commissionAmount,
          })
          .eq("id", affiliateData.affiliateId);

        // Update link conversions
        await supabase
          .from("affiliate_links")
          .update({ conversions: (await supabase.from("affiliate_links").select("conversions").eq("id", affiliateData.linkId).single()).data?.conversions + 1 || 1 })
          .eq("id", affiliateData.linkId);

        // Clear affiliate ref from localStorage
        localStorage.removeItem("affiliate_ref");
      }

      // If Stripe payment, redirect to payment
      if (paymentMethod === "stripe" && hasStripe) {
        // Call edge function to create Stripe checkout session
        const { data: checkoutData, error: checkoutError } = await supabase.functions.invoke("create-stripe-checkout", {
          body: {
            orderId: order.id,
            storeId: store.id,
            items: orderItems,
            total: cartTotal,
            customerEmail: formData.email,
            successUrl: `${window.location.origin}/${slug}/order-confirmation?order=${order.id}`,
            cancelUrl: `${window.location.origin}/${slug}/checkout`,
          },
        });

        if (checkoutError) throw checkoutError;

        if (checkoutData?.url) {
          // Redirect to Stripe Checkout
          window.location.href = checkoutData.url;
          return;
        }
      }

      // For COD or if Stripe isn't configured, complete order directly
      // Reduce inventory for each product
      for (const item of cartItems) {
        const { data: product } = await supabase
          .from("products")
          .select("inventory_quantity")
          .eq("id", item.id)
          .single();

        if (product) {
          const newQuantity = Math.max(0, product.inventory_quantity - item.quantity);
          await supabase
            .from("products")
            .update({ inventory_quantity: newQuantity })
            .eq("id", item.id);
        }
      }

      // Clear cart
      clearCart(storeSlug);

      toast.success("Order placed successfully!");
      navigate(`/${slug}/order-confirmation?order=${order.id}`);
    } catch (error: any) {
      console.error("Order error:", error);
      toast.error(error.message || "Failed to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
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
          <h1 className="text-2xl font-bold text-foreground mb-4">Store Not Found</h1>
          <Button asChild>
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Your cart is empty</h1>
          <p className="text-muted-foreground mb-4">Add some products to continue</p>
          <Button asChild style={{ backgroundColor: primaryColor }} className="text-white">
            <Link to={`/${slug}`}>Continue Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Checkout | {store.name}</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="min-h-screen bg-muted pb-24 md:pb-8">
        {/* Mobile-optimized Header with Store Name */}
        <header 
          className="bg-background border-b border-border sticky top-0 z-50"
          style={{ paddingTop: 'env(safe-area-inset-top)' }}
        >
          <div className="container mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="icon" 
                asChild 
                className="min-w-[44px] min-h-[44px] shrink-0"
              >
                <Link to={`/${slug}`}>
                  <ArrowLeft className="w-5 h-5" />
                </Link>
              </Button>
              <div className="flex flex-col">
                <h1 className="font-semibold text-foreground truncate max-w-[200px] sm:max-w-none">
                  {store.name}
                </h1>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Lock className="w-3 h-3" />
                  <span>Secure Checkout</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6 md:py-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Checkout Form */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                      </div>
                      <div className="col-span-2">
                        <Label htmlFor="address">Address</Label>
                        <Input
                          id="address"
                          required
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          required
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="state">State</Label>
                        <Input
                          id="state"
                          required
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        />
                      </div>
                      <div className="col-span-2">
                        <Label htmlFor="pincode">Pincode</Label>
                        <Input
                          id="pincode"
                          required
                          value={formData.pincode}
                          onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                        />
                      </div>
                    </div>
                  </form>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup
                    value={paymentMethod}
                    onValueChange={(value) => setPaymentMethod(value as "stripe" | "cod")}
                    className="space-y-3"
                  >
                    {hasStripe && (
                      <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
                        <RadioGroupItem value="stripe" id="stripe" />
                        <Label htmlFor="stripe" className="flex-1 cursor-pointer">
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-5 h-5" />
                            <span className="font-medium">Pay with Card</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            Secure payment via Stripe
                          </p>
                        </Label>
                      </div>
                    )}
                    {hasCOD && (
                      <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-secondary/50 cursor-pointer">
                        <RadioGroupItem value="cod" id="cod" />
                        <Label htmlFor="cod" className="flex-1 cursor-pointer">
                          <div className="flex items-center gap-2">
                            <ShoppingBag className="w-5 h-5" />
                            <span className="font-medium">Cash on Delivery</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            Pay when you receive your order
                          </p>
                        </Label>
                      </div>
                    )}
                    {!hasStripe && !hasCOD && (
                      <div className="p-4 bg-secondary/50 rounded-lg text-center">
                        <p className="text-muted-foreground">
                          No payment methods available. Contact the store owner.
                        </p>
                      </div>
                    )}
                  </RadioGroup>

                  {/* Desktop button - hidden on mobile */}
                  <div className="pt-6 hidden md:block">
                    <Button
                      type="submit"
                      form="checkout-form"
                      className="w-full text-white min-h-[48px]"
                      style={{ backgroundColor: primaryColor }}
                      disabled={submitting || (!hasStripe && !hasCOD)}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4 mr-2" />
                          {paymentMethod === "stripe" ? `Pay $${cartTotal.toFixed(2)}` : `Place Order ($${cartTotal.toFixed(2)})`}
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div>
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-md"
                        />
                      )}
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{item.name}</h4>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}

                  <div className="border-t border-border pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="text-green-600">Free</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg pt-2 border-t border-border">
                      <span>Total</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        {/* Fixed bottom button for mobile */}
        <div 
          className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4 md:hidden z-50"
          style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="font-semibold text-lg">${cartTotal.toFixed(2)}</span>
          </div>
          <Button
            type="submit"
            form="checkout-form"
            className="w-full text-white min-h-[52px] text-base font-medium"
            style={{ backgroundColor: primaryColor }}
            disabled={submitting || (!hasStripe && !hasCOD)}
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="w-5 h-5 mr-2" />
                {paymentMethod === "stripe" ? "Pay Now" : "Place Order"}
              </>
            )}
          </Button>
        </div>
      </div>
    </>
  );
};

export default Checkout;
