import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAffiliate } from "@/hooks/useAffiliate";
import { DollarSign, Users, TrendingUp, Video, CheckCircle2, ArrowRight } from "lucide-react";

export default function AffiliateSignup() {
  const navigate = useNavigate();
  const { affiliate, registerAsAffiliate, isLoading } = useAffiliate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setIsLoggedIn(!!user);
    };
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setIsLoggedIn(!!session?.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (affiliate) {
      navigate("/affiliate/dashboard");
    }
  }, [affiliate, navigate]);

  const handleSignup = async () => {
    if (!isLoggedIn) {
      navigate("/auth?redirect=/affiliate");
      return;
    }

    setIsRegistering(true);
    const result = await registerAsAffiliate();
    setIsRegistering(false);

    if (result) {
      navigate("/affiliate/dashboard");
    }
  };

  const benefits = [
    {
      icon: DollarSign,
      title: "10% Commission",
      description: "Earn 10% on every sale you generate through your unique affiliate links"
    },
    {
      icon: Video,
      title: "Go Live & Sell",
      description: "Broadcast live shopping sessions showcasing products to your audience"
    },
    {
      icon: TrendingUp,
      title: "Track Everything",
      description: "Real-time dashboard showing clicks, conversions, and earnings"
    },
    {
      icon: Users,
      title: "No Investment",
      description: "Zero upfront costs. We handle inventory, shipping, and customer service"
    }
  ];

  const steps = [
    "Sign up as an affiliate (free)",
    "Browse products and generate your unique links",
    "Share links or go live to promote products",
    "Earn commission on every sale",
    "Track orders and get paid"
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge className="mb-4" variant="secondary">
            GrowGlobal Affiliate Program
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Earn Money Promoting Products You Love
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Join our affiliate program and earn commissions by sharing products with your audience. 
            Go live, create content, and build passive income.
          </p>
          <Button size="lg" onClick={handleSignup} disabled={isRegistering}>
            {isRegistering ? (
              "Joining..."
            ) : isLoggedIn ? (
              <>
                Join Now - It's Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </>
            ) : (
              <>
                Sign In to Join
                <ArrowRight className="ml-2 w-5 h-5" />
              </>
            )}
          </Button>
        </div>

        {/* Benefits Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {benefits.map((benefit, index) => (
            <Card key={index} className="text-center">
              <CardHeader>
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <benefit.icon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">{benefit.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{benefit.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* How It Works */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">How It Works</h2>
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div key={index} className="flex items-center gap-4 p-4 bg-card rounded-lg border">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  {index + 1}
                </div>
                <span className="text-foreground">{step}</span>
                <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />
              </div>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Button size="lg" onClick={handleSignup} disabled={isRegistering}>
              {isLoggedIn ? "Start Earning Today" : "Sign In to Get Started"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
