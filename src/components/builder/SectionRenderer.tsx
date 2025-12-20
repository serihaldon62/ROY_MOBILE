import { Button } from "@/components/ui/button";
import { ShoppingBag, Star, Image, Shield, Truck, RefreshCw, Mail, Zap } from "lucide-react";
import { SectionContent } from "./SectionSettings";
import { LiveProductSection } from "./LiveProductSection";

interface SectionRendererProps {
  section: {
    id: string;
    type: string;
    label: string;
    content?: SectionContent;
  };
}

export const SectionRenderer = ({ section }: SectionRendererProps) => {
  const content = section.content || {};

  const getBgClass = (bg?: string) => {
    switch (bg) {
      case "primary":
        return "bg-primary/20";
      case "secondary":
        return "bg-secondary";
      case "accent":
        return "bg-accent/20";
      case "muted":
        return "bg-muted";
      case "gradient":
        return "bg-gradient-to-br from-primary/20 via-background to-accent/10";
      default:
        return "bg-gradient-to-br from-primary/10 via-background to-accent/5";
    }
  };

  const getTextAlign = (align?: string) => {
    switch (align) {
      case "left":
        return "text-left";
      case "right":
        return "text-right";
      default:
        return "text-center";
    }
  };

  switch (section.type) {
    case "hero":
      return (
        <div className={`${getBgClass(content.backgroundColor)} rounded-xl p-12 md:p-16 text-center relative overflow-hidden`}>
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground mb-4">
              {content.title || "Your Store Name"}
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              {content.subtitle || "Welcome to our amazing store"}
            </p>
            <Button variant="hero" size="lg" className="shadow-glow">
              {content.buttonText || "Shop Now"}
            </Button>
          </div>
        </div>
      );

    case "products":
      return (
        <div className="py-4">
          <LiveProductSection
            title={content.title || "Featured Products"}
            limit={content.productCount ? parseInt(content.productCount) : 6}
            category={content.category}
          />
        </div>
      );

    case "testimonials":
      return (
        <div className="text-center py-12 px-4">
          <h3 className="text-2xl font-display font-bold text-foreground mb-8">
            {content.title || "What Our Customers Say"}
          </h3>
          <div className="max-w-lg mx-auto bg-card border border-border rounded-2xl p-8 shadow-soft">
            <div className="flex justify-center gap-1 mb-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-5 h-5 text-accent fill-accent" />
              ))}
            </div>
            <p className="text-lg text-muted-foreground italic mb-6">
              "{content.testimonialText || "Amazing products and fast delivery! Will definitely order again."}"
            </p>
            <p className="font-medium text-foreground">
              — {content.testimonialAuthor || "Happy Customer"}
            </p>
          </div>
        </div>
      );

    case "text":
      return (
        <div className={`py-10 px-4 ${getTextAlign(content.textAlign)}`}>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {content.title || "Click the settings icon to edit this text block"}
          </p>
        </div>
      );

    case "image":
      return (
        <div className="aspect-[21/9] bg-gradient-to-br from-secondary to-muted rounded-xl flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer">
          <div className="text-center">
            <Image className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Click to add image</p>
          </div>
        </div>
      );

    case "featured":
      return (
        <div className="flex flex-col md:flex-row gap-8 items-center p-8">
          <div className="w-full md:w-1/2 aspect-square bg-gradient-to-br from-secondary to-muted rounded-2xl flex items-center justify-center">
            <ShoppingBag className="w-20 h-20 text-muted-foreground" />
          </div>
          <div className="w-full md:w-1/2 text-center md:text-left">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary mb-2 block">
              Featured
            </span>
            <h3 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-3">
              {content.productTitle || "Featured Product"}
            </h3>
            <p className="text-muted-foreground mb-6">
              {content.productDescription || "Product description goes here. Highlight the key features and benefits."}
            </p>
            <p className="text-2xl font-bold text-primary mb-6">
              {content.productPrice || "$99.00"}
            </p>
            <Button variant="hero" size="lg">
              {content.buttonText || "Add to Cart"}
            </Button>
          </div>
        </div>
      );

    case "trust-badges":
      return (
        <div className="py-10 border-y border-border bg-muted/50">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            <div className="flex items-center gap-3 text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Truck className="w-6 h-6 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium text-foreground text-sm">Free Shipping</p>
                <p className="text-xs text-muted-foreground">On orders $50+</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium text-foreground text-sm">Secure Payment</p>
                <p className="text-xs text-muted-foreground">100% protected</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <RefreshCw className="w-6 h-6 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium text-foreground text-sm">Easy Returns</p>
                <p className="text-xs text-muted-foreground">30-day policy</p>
              </div>
            </div>
          </div>
        </div>
      );

    case "newsletter":
      return (
        <div className="py-12 px-4 bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl text-center">
          <Mail className="w-10 h-10 text-primary mx-auto mb-4" />
          <h3 className="text-2xl font-display font-bold text-foreground mb-2">
            {content.title || "Stay Updated"}
          </h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            {content.subtitle || "Subscribe for exclusive offers and updates"}
          </p>
          <div className="flex gap-2 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-2 rounded-lg border border-border bg-background text-sm"
            />
            <Button variant="hero">Subscribe</Button>
          </div>
        </div>
      );

    case "announcement":
      return (
        <div className="bg-primary text-primary-foreground py-3 px-4 text-center text-sm font-medium rounded-lg">
          <Zap className="w-4 h-4 inline-block mr-2" />
          {content.text || "🎉 Free shipping on orders over $50!"}
        </div>
      );

    case "collection":
      return (
        <div className="py-8">
          <h3 className="text-2xl font-display font-bold text-foreground mb-6 text-center">
            {content.title || "Shop by Category"}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {["Category 1", "Category 2", "Category 3", "Category 4"].map((cat, i) => (
              <div
                key={i}
                className="aspect-square bg-gradient-to-br from-secondary to-muted rounded-xl flex items-center justify-center hover:shadow-soft transition-shadow cursor-pointer group"
              >
                <p className="font-medium text-foreground group-hover:text-primary transition-colors">{cat}</p>
              </div>
            ))}
          </div>
        </div>
      );

    default:
      return (
        <div className="py-8 text-center text-muted-foreground">Unknown section type</div>
      );
  }
};