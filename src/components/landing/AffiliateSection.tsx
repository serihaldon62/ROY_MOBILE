import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Users, DollarSign, Video, TrendingUp, ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export const AffiliateSection = () => {
  const { t } = useLanguage();

  const benefits = [
    {
      icon: DollarSign,
      title: "10% Commission",
      description: "Earn on every sale you generate"
    },
    {
      icon: Video,
      title: "Go Live & Sell",
      description: "Broadcast live shopping sessions"
    },
    {
      icon: TrendingUp,
      title: "Track Earnings",
      description: "Real-time dashboard analytics"
    },
    {
      icon: Users,
      title: "No Investment",
      description: "Zero upfront costs to start"
    }
  ];

  return (
    <section className="py-24 bg-gradient-to-b from-secondary/30 to-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left - Content */}
          <div>
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              Affiliate Program
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              Earn Money by{" "}
              <span className="text-gradient">Promoting Products</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-lg">
              Join our affiliate network and start earning commissions. Go live, share products, 
              and build passive income with zero investment.
            </p>
            
            <div className="flex flex-wrap gap-4 mb-8">
              <Button asChild size="lg">
                <Link to="/affiliate">
                  Join Now - It's Free
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/affiliate">
                  Learn More
                </Link>
              </Button>
            </div>
          </div>

          {/* Right - Benefits Grid */}
          <div className="grid grid-cols-2 gap-4">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-card"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <benefit.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
