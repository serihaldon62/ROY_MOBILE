import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Video, Coins, Check, Loader2, Sparkles, Zap, Crown, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const VIDEO_CREDIT_PACKAGES = [
  {
    id: "starter",
    name: "Starter Pack",
    credits: 60,
    videos: 3,
    price: 9.99,
    icon: Sparkles,
    color: "from-blue-500 to-cyan-500",
    features: ["3 AI video generations", "HD quality", "Social-ready formats"],
  },
  {
    id: "creator",
    name: "Creator Pack",
    credits: 200,
    videos: 10,
    price: 29.99,
    icon: Zap,
    popular: true,
    color: "from-primary to-purple-500",
    features: ["10 AI video generations", "HD quality", "Priority processing", "Save 25%"],
  },
  {
    id: "business",
    name: "Business Pack",
    credits: 500,
    videos: 25,
    price: 59.99,
    icon: Crown,
    color: "from-amber-500 to-orange-500",
    features: ["25 AI video generations", "HD quality", "Priority processing", "Save 40%"],
  },
  {
    id: "enterprise",
    name: "Enterprise Pack",
    credits: 1200,
    videos: 60,
    price: 99.99,
    icon: Building2,
    color: "from-emerald-500 to-teal-500",
    features: ["60 AI video generations", "HD quality", "Priority processing", "Save 58%"],
  },
];

export default function BuyVideoCredits() {
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [currentCredits, setCurrentCredits] = useState<number>(0);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    loadCurrentCredits();
    handlePaymentCallback();
  }, []);

  const loadCurrentCredits = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("wallets")
      .select("video_credits")
      .eq("user_id", user.id)
      .single();

    if (data) {
      setCurrentCredits((data as { video_credits: number }).video_credits || 0);
    }
  };

  const handlePaymentCallback = async () => {
    const success = searchParams.get("success");
    const sessionId = searchParams.get("session_id");
    const canceled = searchParams.get("canceled");

    if (canceled) {
      toast.info("Payment was cancelled");
      window.history.replaceState({}, "", "/buy-video-credits");
      return;
    }

    if (success && sessionId) {
      setIsVerifying(true);
      try {
        const { data, error } = await supabase.functions.invoke("verify-video-credits-payment", {
          body: { sessionId },
        });

        if (error) throw error;

        if (data?.success) {
          toast.success(`Successfully added ${data.credits_added} video credits!`);
          setCurrentCredits(data.new_balance);
        }
      } catch (error) {
        console.error("Verification error:", error);
        toast.error("Failed to verify payment. Please contact support.");
      } finally {
        setIsVerifying(false);
        window.history.replaceState({}, "", "/buy-video-credits");
      }
    }
  };

  const handlePurchase = async (packageId: string) => {
    setIsLoading(packageId);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please sign in first");
        return;
      }

      const { data, error } = await supabase.functions.invoke("purchase-video-credits", {
        body: { packageId },
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error("Purchase error:", error);
      toast.error("Failed to start purchase. Please try again.");
    } finally {
      setIsLoading(null);
    }
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <h2 className="text-xl font-semibold">Verifying your payment...</h2>
          <p className="text-muted-foreground">Please wait while we add your credits</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" asChild>
            <Link to="/social-content" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Link>
          </Button>
          <Card className="px-4 py-2 bg-gradient-to-r from-primary/10 to-primary/5">
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-primary" />
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Current Balance</p>
                <p className="text-lg font-bold">{currentCredits} credits</p>
              </div>
            </div>
          </Card>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center mx-auto mb-6">
            <Video className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl lg:text-4xl font-display font-bold mb-4">
            Buy Video Credits
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Create stunning AI-powered video ads from your product images. 
            Each video costs <strong>20 credits</strong>.
          </p>
        </div>

        {/* Packages */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {VIDEO_CREDIT_PACKAGES.map((pkg) => (
            <Card 
              key={pkg.id} 
              className={`relative overflow-hidden ${pkg.popular ? "border-primary shadow-lg scale-105" : ""}`}
            >
              {pkg.popular && (
                <div className="absolute top-0 right-0">
                  <Badge className="rounded-bl-lg rounded-tr-lg rounded-br-none rounded-tl-none bg-primary">
                    Most Popular
                  </Badge>
                </div>
              )}
              <CardHeader className="text-center pb-2">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${pkg.color} flex items-center justify-center mx-auto mb-3`}>
                  <pkg.icon className="w-6 h-6 text-white" />
                </div>
                <CardTitle>{pkg.name}</CardTitle>
                <CardDescription>
                  {pkg.videos} videos
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <div className="mb-4">
                  <span className="text-4xl font-bold">${pkg.price}</span>
                </div>
                <div className="text-sm text-muted-foreground mb-4">
                  <Coins className="w-4 h-4 inline mr-1" />
                  {pkg.credits} credits
                </div>
                <ul className="text-sm space-y-2 mb-6 text-left">
                  {pkg.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-primary shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => handlePurchase(pkg.id)}
                  disabled={isLoading !== null}
                  className="w-full"
                  variant={pkg.popular ? "default" : "outline"}
                >
                  {isLoading === pkg.id ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Buy Now"
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto mt-16">
          <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <Card className="p-4">
              <h3 className="font-medium mb-2">How many credits per video?</h3>
              <p className="text-sm text-muted-foreground">
                Each AI-generated video costs 20 credits. This covers the AI processing and storage.
              </p>
            </Card>
            <Card className="p-4">
              <h3 className="font-medium mb-2">Do credits expire?</h3>
              <p className="text-sm text-muted-foreground">
                No! Your video credits never expire. Use them whenever you need.
              </p>
            </Card>
            <Card className="p-4">
              <h3 className="font-medium mb-2">Can I get a refund?</h3>
              <p className="text-sm text-muted-foreground">
                Credits are non-refundable once purchased, but we're happy to help if you have issues with video generation.
              </p>
            </Card>
            <Card className="p-4">
              <h3 className="font-medium mb-2">What video formats are supported?</h3>
              <p className="text-sm text-muted-foreground">
                Videos are generated in formats optimized for Instagram Reels and Facebook, perfect for social media marketing.
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
