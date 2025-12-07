import { Button } from "@/components/ui/button";
import { ShoppingBag, Star, Image } from "lucide-react";
import { SectionContent } from "./SectionSettings";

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
      default:
        return "bg-gradient-to-r from-primary/20 to-accent/20";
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
        <div className={`${getBgClass(content.backgroundColor)} rounded-xl p-12 text-center`}>
          <h2 className="text-3xl font-bold text-foreground mb-4">
            {content.title || "Your Store Name"}
          </h2>
          <p className="text-muted-foreground mb-6">
            {content.subtitle || "Welcome to our amazing store"}
          </p>
          <Button variant="hero" size="lg">
            {content.buttonText || "Shop Now"}
          </Button>
        </div>
      );

    case "products":
      return (
        <div>
          <h3 className="text-xl font-semibold text-foreground mb-4">
            {content.title || "Featured Products"}
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-secondary rounded-lg aspect-square flex items-center justify-center hover:bg-secondary/80 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-8 h-8 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>
      );

    case "testimonials":
      return (
        <div className="text-center py-8">
          <h3 className="text-xl font-semibold text-foreground mb-6">
            {content.title || "What Our Customers Say"}
          </h3>
          <div className="max-w-md mx-auto bg-secondary rounded-xl p-6">
            <div className="flex justify-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-5 h-5 text-accent fill-accent" />
              ))}
            </div>
            <p className="text-muted-foreground italic">
              "{content.testimonialText || "Amazing products and fast delivery!"}"
            </p>
            <p className="text-sm font-medium text-foreground mt-4">
              - {content.testimonialAuthor || "Happy Customer"}
            </p>
          </div>
        </div>
      );

    case "text":
      return (
        <div className={`py-8 ${getTextAlign(content.textAlign)}`}>
          <p className="text-muted-foreground">
            {content.title || "Click the settings icon to edit this text block"}
          </p>
        </div>
      );

    case "image":
      return (
        <div className="aspect-video bg-secondary rounded-xl flex items-center justify-center hover:bg-secondary/80 transition-colors cursor-pointer">
          <Image className="w-12 h-12 text-muted-foreground" />
        </div>
      );

    case "featured":
      return (
        <div className="flex gap-8 items-center">
          <div className="w-1/2 aspect-square bg-secondary rounded-xl flex items-center justify-center hover:bg-secondary/80 transition-colors cursor-pointer">
            <ShoppingBag className="w-16 h-16 text-muted-foreground" />
          </div>
          <div className="w-1/2">
            <h3 className="text-2xl font-bold text-foreground mb-2">
              {content.productTitle || "Featured Product"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {content.productDescription || "Product description goes here"}
            </p>
            <p className="text-xl font-bold text-primary mb-4">
              {content.productPrice || "$99.00"}
            </p>
            <Button variant="hero">{content.buttonText || "Add to Cart"}</Button>
          </div>
        </div>
      );

    default:
      return (
        <div className="py-8 text-center text-muted-foreground">Unknown section type</div>
      );
  }
};
