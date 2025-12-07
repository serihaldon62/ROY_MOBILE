import { 
  MousePointer2, 
  Layers, 
  MessageCircle, 
  CreditCard, 
  Package, 
  BarChart3,
  Smartphone,
  Zap
} from "lucide-react";

const features = [
  {
    icon: MousePointer2,
    title: "Drag & Drop Builder",
    description: "Build beautiful storefronts without touching code. Simply drag sections and customize everything visually.",
    color: "primary",
  },
  {
    icon: Layers,
    title: "Ready-Made Sections",
    description: "Choose from dozens of pre-built sections: hero banners, product grids, testimonials, and more.",
    color: "accent",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp Bot Integration",
    description: "Manage your store from WhatsApp. Add products, check orders, update inventory with simple commands.",
    color: "primary",
  },
  {
    icon: CreditCard,
    title: "Stripe Payments",
    description: "Accept payments globally with Stripe. Secure checkout, multiple currencies, and automatic receipts.",
    color: "accent",
  },
  {
    icon: Package,
    title: "Inventory Management",
    description: "Track stock levels, set alerts for low inventory, and manage variants like sizes and colors.",
    color: "primary",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description: "Understand your customers with detailed analytics. Track sales, visitors, and conversion rates.",
    color: "accent",
  },
  {
    icon: Smartphone,
    title: "Mobile Optimized",
    description: "Every store is fully responsive. Your customers can shop seamlessly on any device.",
    color: "primary",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Built for speed. Fast loading stores that convert better and rank higher on search engines.",
    color: "accent",
  },
];

export const Features = () => {
  return (
    <section id="features" className="py-24 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Features
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Everything You Need to{" "}
            <span className="text-gradient">Sell Online</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            From storefront builder to order management, we've got you covered with powerful features that are easy to use.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 ${
                feature.color === "primary" ? "bg-primary/10" : "bg-accent/10"
              }`}>
                <feature.icon className={`w-6 h-6 ${
                  feature.color === "primary" ? "text-primary" : "text-accent"
                }`} />
              </div>
              <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
