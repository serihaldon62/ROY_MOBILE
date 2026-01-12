import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Brain,
  Coins,
  Check,
  ArrowLeft,
  Loader2,
  Sparkles,
  Zap,
  Crown,
  Shield,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const CREDIT_PACKAGES = [
  {
    id: "starter",
    name: "Starter Pack",
    credits: 50,
    price: 499,
    icon: Zap,
    features: ["50 AI credits", "Basic business insights", "Email support"],
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: "growth",
    name: "Growth Pack",
    credits: 150,
    price: 999,
    icon: Sparkles,
    popular: true,
    features: ["150 AI credits", "Advanced analytics", "Priority support", "33% savings"],
    color: "from-primary to-accent",
  },
  {
    id: "pro",
    name: "Pro Pack",
    credits: 500,
    price: 2499,
    icon: Crown,
    features: ["500 AI credits", "Full business suite", "Dedicated support", "50% savings"],
    color: "from-amber-500 to-orange-500",
  },
];

const BuyCredits = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [currentCredits, setCurrentCredits] = useState<number | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    loadCurrentCredits();
    handlePaymentCallback();
  }, []);

  const loadCurrentCredits = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      navigate("/auth");
      return;
    }

    const { data: wallet } = await supabase
      .from("wallets")
      .select("ai_credits")
      .eq("user_id", session.user.id)
      .maybeSingle();

    setCurrentCredits(wallet?.ai_credits ?? 10);
  };

  const handlePaymentCallback = async () => {
    const success = searchParams.get("credits_success");
    const sessionId = searchParams.get("session_id");
    const cancelled = searchParams.get("credits_cancelled");

    if (cancelled) {
      toast({
        variant: "destructive",
        title: "Payment cancelled",
        description: "Your credit purchase was cancelled.",
      });
      navigate("/buy-credits", { replace: true });
      return;
    }

    if (success && sessionId) {
      setIsVerifying(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-credits-payment`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session?.access_token}`,
            },
            body: JSON.stringify({ sessionId }),
          }
        );

        const data = await response.json();

        if (response.ok && data.success) {
          toast({
            title: "Payment successful! 🎉",
            description: `${data.credits_added} AI credits have been added to your account.`,
          });
          setCurrentCredits(data.new_balance);
        } else {
          throw new Error(data.error || "Verification failed");
        }
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Verification failed",
          description: error.message,
        });
      } finally {
        setIsVerifying(false);
        navigate("/buy-credits", { replace: true });
      }
    }
  };

  const handlePurchase = async (packageId: string) => {
    setIsLoading(packageId);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        navigate("/auth");
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/purchase-ai-credits`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ packageId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to initiate payment");
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Payment failed",
        description: error.message,
      });
      setIsLoading(null);
    }
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-foreground">Verifying payment...</h2>
          <p className="text-muted-foreground">Please wait while we confirm your purchase.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b border-border bg-background/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <div className="flex items-center gap-2 bg-muted px-4 py-2 rounded-full">
            <Coins className="w-4 h-4 text-primary" />
            <span className="font-semibold">{currentCredits ?? "..."}</span>
            <span className="text-sm text-muted-foreground">credits</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent mb-6">
            <Brain className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Power Up Your Business with AI Credits
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Get personalized business insights, sales analysis, and growth strategies powered by AI.
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {CREDIT_PACKAGES.map((pkg) => {
            const IconComponent = pkg.icon;
            return (
              <Card
                key={pkg.id}
                className={`relative overflow-hidden transition-all hover:shadow-lg ${
                  pkg.popular ? "border-primary shadow-primary/20 shadow-lg scale-105" : "border-border"
                }`}
              >
                {pkg.popular && (
                  <div className="absolute top-0 right-0">
                    <Badge className="rounded-none rounded-bl-lg bg-primary text-primary-foreground">
                      Most Popular
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-4">
                  <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${pkg.color} mx-auto mb-4`}>
                    <IconComponent className="w-7 h-7 text-white" />
                  </div>
                  <CardTitle className="text-xl">{pkg.name}</CardTitle>
                  <CardDescription>
                    <span className="text-3xl font-bold text-foreground">₹{pkg.price}</span>
                    <span className="text-muted-foreground ml-1">one-time</span>
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="text-center py-3 bg-muted rounded-lg">
                    <div className="flex items-center justify-center gap-2">
                      <Coins className="w-5 h-5 text-primary" />
                      <span className="text-2xl font-bold text-foreground">{pkg.credits}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">AI Credits</p>
                  </div>
                  
                  <ul className="space-y-2">
                    {pkg.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-primary shrink-0" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button
                    className="w-full"
                    size="lg"
                    variant={pkg.popular ? "default" : "outline"}
                    onClick={() => handlePurchase(pkg.id)}
                    disabled={isLoading !== null}
                  >
                    {isLoading === pkg.id ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>Purchase Now</>
                    )}
                  </Button>
                  
                  <p className="text-xs text-center text-muted-foreground">
                    ₹{(pkg.price / pkg.credits).toFixed(1)} per credit
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-8 py-8 border-t border-border">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Shield className="w-5 h-5" />
            <span className="text-sm">Secure Payment</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Coins className="w-5 h-5" />
            <span className="text-sm">Instant Credits</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Check className="w-5 h-5" />
            <span className="text-sm">No Expiry</span>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-12 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-foreground mb-8">
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold text-foreground mb-1">What can I do with AI credits?</h3>
              <p className="text-sm text-muted-foreground">
                Each credit lets you ask the AI Business Helper one question. Get insights on sales, products, marketing, and more.
              </p>
            </div>
            
            <div className="p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold text-foreground mb-1">Do credits expire?</h3>
              <p className="text-sm text-muted-foreground">
                No! Your credits never expire. Use them whenever you need business advice.
              </p>
            </div>
            
            <div className="p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold text-foreground mb-1">Can I get a refund?</h3>
              <p className="text-sm text-muted-foreground">
                We offer refunds for unused credits within 7 days of purchase. Contact support for assistance.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BuyCredits;
