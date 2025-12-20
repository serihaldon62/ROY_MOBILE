import { useState } from "react";
import { X, Palette, Type, Image, AlignLeft, AlignCenter, AlignRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface SectionSettingsProps {
  section: {
    id: string;
    type: string;
    label: string;
    content?: SectionContent;
  };
  onClose: () => void;
  onUpdate: (content: SectionContent) => void;
}

export interface SectionContent {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonLink?: string;
  backgroundColor?: string;
  textAlign?: "left" | "center" | "right";
  testimonialText?: string;
  testimonialAuthor?: string;
  productTitle?: string;
  productDescription?: string;
  productPrice?: string;
  productCount?: string;
  category?: string;
  text?: string;
}

const colorOptions = [
  { value: "primary", label: "Primary", class: "bg-primary" },
  { value: "secondary", label: "Secondary", class: "bg-secondary" },
  { value: "accent", label: "Accent", class: "bg-accent" },
  { value: "muted", label: "Muted", class: "bg-muted" },
];

export const SectionSettings = ({ section, onClose, onUpdate }: SectionSettingsProps) => {
  const [content, setContent] = useState<SectionContent>(section.content || {});

  const handleChange = (key: keyof SectionContent, value: string) => {
    const updated = { ...content, [key]: value };
    setContent(updated);
    onUpdate(updated);
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-foreground">Edit {section.label}</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="space-y-5">
        {/* Hero Section Settings */}
        {section.type === "hero" && (
          <>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Type className="w-4 h-4" />
                Heading
              </Label>
              <Input
                value={content.title || ""}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="Your Store Name"
              />
            </div>
            <div className="space-y-2">
              <Label>Subheading</Label>
              <Input
                value={content.subtitle || ""}
                onChange={(e) => handleChange("subtitle", e.target.value)}
                placeholder="Welcome to our amazing store"
              />
            </div>
            <div className="space-y-2">
              <Label>Button Text</Label>
              <Input
                value={content.buttonText || ""}
                onChange={(e) => handleChange("buttonText", e.target.value)}
                placeholder="Shop Now"
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Background Style
              </Label>
              <div className="flex gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => handleChange("backgroundColor", color.value)}
                    className={`w-8 h-8 rounded-lg ${color.class} border-2 transition-all ${
                      content.backgroundColor === color.value
                        ? "border-foreground scale-110"
                        : "border-transparent hover:scale-105"
                    }`}
                    title={color.label}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {/* Text Section Settings */}
        {section.type === "text" && (
          <>
            <div className="space-y-2">
              <Label>Text Content</Label>
              <Textarea
                value={content.title || ""}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="Enter your text here..."
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label>Text Alignment</Label>
              <div className="flex gap-2">
                {[
                  { value: "left", icon: AlignLeft },
                  { value: "center", icon: AlignCenter },
                  { value: "right", icon: AlignRight },
                ].map(({ value, icon: Icon }) => (
                  <button
                    key={value}
                    onClick={() => handleChange("textAlign", value)}
                    className={`p-2 rounded-lg border transition-all ${
                      content.textAlign === value
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Testimonials Section Settings */}
        {section.type === "testimonials" && (
          <>
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={content.title || ""}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="What Our Customers Say"
              />
            </div>
            <div className="space-y-2">
              <Label>Testimonial Quote</Label>
              <Textarea
                value={content.testimonialText || ""}
                onChange={(e) => handleChange("testimonialText", e.target.value)}
                placeholder="Amazing products and fast delivery!"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Customer Name</Label>
              <Input
                value={content.testimonialAuthor || ""}
                onChange={(e) => handleChange("testimonialAuthor", e.target.value)}
                placeholder="Happy Customer"
              />
            </div>
          </>
        )}

        {/* Featured Product Settings */}
        {section.type === "featured" && (
          <>
            <div className="space-y-2">
              <Label>Product Title</Label>
              <Input
                value={content.productTitle || ""}
                onChange={(e) => handleChange("productTitle", e.target.value)}
                placeholder="Featured Product"
              />
            </div>
            <div className="space-y-2">
              <Label>Product Description</Label>
              <Textarea
                value={content.productDescription || ""}
                onChange={(e) => handleChange("productDescription", e.target.value)}
                placeholder="Product description goes here"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Price</Label>
              <Input
                value={content.productPrice || ""}
                onChange={(e) => handleChange("productPrice", e.target.value)}
                placeholder="$99.00"
              />
            </div>
            <div className="space-y-2">
              <Label>Button Text</Label>
              <Input
                value={content.buttonText || ""}
                onChange={(e) => handleChange("buttonText", e.target.value)}
                placeholder="Add to Cart"
              />
            </div>
          </>
        )}

        {/* Products Grid Settings */}
        {section.type === "products" && (
          <>
            <div className="space-y-2">
              <Label>Section Title</Label>
              <Input
                value={content.title || ""}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="Featured Products"
              />
            </div>
          </>
        )}

        {/* Image Gallery Settings */}
        {section.type === "image" && (
          <>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Image className="w-4 h-4" />
                Image Gallery
              </Label>
              <p className="text-xs text-muted-foreground">
                Click on the placeholder in the canvas to upload images
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
