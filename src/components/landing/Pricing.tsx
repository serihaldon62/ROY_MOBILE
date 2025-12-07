import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Starter",
    price: "Free",
    period: "forever",
    description: "Perfect to try out StoreCraft",
    features: [
      "1 Store",
      "Up to 2 Products",
      "Basic Analytics",
      "WhatsApp Notifications",
      "Stripe Checkout",
      "Community Support",
    ],
    cta: "Start Free",
    popular: false,
  },
  {
    name: "Growth",
    price: "$5.99",
    period: "/month per 10 products",
    description: "Scale your store as you grow",
    features: [
      "Unlimited Stores",
      "10 Products included",
      "+$5.99/10 more products",
      "Advanced Analytics",
      "WhatsApp Bot Commands",
      "Priority Support",
      "Custom Domain",
      "Remove StoreCraft Badge",
    ],
    cta: "Start Growing",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "contact us",
    description: "For high-volume sellers",
    features: [
      "Unlimited Everything",
      "Dedicated Account Manager",
      "API Access",
      "White-label Solution",
      "SLA Guarantee",
      "Custom Integrations",
      "Phone Support",
      "Training & Onboarding",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

export const Pricing = () => {
  return (
    <section id="pricing" className="py-24 bg-background relative overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Pricing
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Start Free,{" "}
            <span className="text-gradient">Scale as You Grow</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            No credit card required. Only pay when you need more products.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={plan.name}
              className={`relative p-8 rounded-2xl transition-all duration-300 ${
                plan.popular
                  ? "bg-card border-2 border-primary shadow-glow scale-105"
                  : "bg-card border border-border/50 hover:border-primary/30 hover:shadow-card"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full gradient-primary text-primary-foreground text-sm font-medium flex items-center gap-1.5 shadow-glow">
                  <Sparkles className="w-4 h-4" />
                  Most Popular
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="font-display font-semibold text-xl text-foreground mb-2">
                  {plan.name}
                </h3>
                <div className="mb-2">
                  <span className="font-display text-4xl font-bold text-foreground">
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground text-sm ml-1">
                    {plan.period}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {plan.description}
                </p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      plan.popular ? "bg-primary/10" : "bg-secondary"
                    }`}>
                      <Check className={`w-3 h-3 ${
                        plan.popular ? "text-primary" : "text-muted-foreground"
                      }`} />
                    </div>
                    <span className="text-sm text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.popular ? "hero" : "outline"}
                size="lg"
                className="w-full"
                asChild
              >
                <Link to="/auth?mode=signup">{plan.cta}</Link>
              </Button>
            </div>
          ))}
        </div>

        {/* FAQ teaser */}
        <div className="mt-16 text-center">
          <p className="text-muted-foreground">
            Have questions?{" "}
            <a href="#" className="text-primary hover:underline font-medium">
              Check our FAQ
            </a>{" "}
            or{" "}
            <a href="#" className="text-primary hover:underline font-medium">
              contact support
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};
