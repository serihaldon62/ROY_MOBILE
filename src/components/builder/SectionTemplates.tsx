import { 
  Layout, 
  ShoppingBag, 
  Star, 
  Type, 
  Image, 
  MessageSquare,
  Sparkles,
  Grid3X3,
  Layers,
  Zap,
  Award,
  Users,
  Mail,
  ArrowRight
} from "lucide-react";

export interface SectionTemplate {
  id: string;
  type: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  category: "essential" | "content" | "social" | "marketing";
  defaultContent?: Record<string, any>;
}

export const SECTION_TEMPLATES: SectionTemplate[] = [
  // Essential sections
  {
    id: "hero",
    type: "hero",
    label: "Hero Banner",
    icon: Layout,
    description: "Eye-catching banner with headline and CTA",
    category: "essential",
    defaultContent: {
      title: "Welcome to Our Store",
      subtitle: "Discover amazing products at great prices",
      buttonText: "Shop Now",
      backgroundColor: "gradient"
    }
  },
  {
    id: "products",
    type: "products",
    label: "Product Grid",
    icon: Grid3X3,
    description: "Display your products in a responsive grid",
    category: "essential",
    defaultContent: {
      title: "Featured Products",
      productCount: "6",
      columns: "3"
    }
  },
  {
    id: "featured",
    type: "featured",
    label: "Featured Product",
    icon: Star,
    description: "Highlight a single product with details",
    category: "essential",
    defaultContent: {
      productTitle: "Best Seller",
      productDescription: "Our most popular product",
      productPrice: "$99.00",
      buttonText: "Add to Cart"
    }
  },
  
  // Content sections
  {
    id: "text",
    type: "text",
    label: "Rich Text",
    icon: Type,
    description: "Add custom text content",
    category: "content"
  },
  {
    id: "image",
    type: "image",
    label: "Image Banner",
    icon: Image,
    description: "Full-width image with optional overlay",
    category: "content"
  },
  {
    id: "collection",
    type: "collection",
    label: "Collection List",
    icon: Layers,
    description: "Show product categories/collections",
    category: "content",
    defaultContent: {
      title: "Shop by Category"
    }
  },
  
  // Social proof sections
  {
    id: "testimonials",
    type: "testimonials",
    label: "Testimonials",
    icon: MessageSquare,
    description: "Customer reviews and feedback",
    category: "social",
    defaultContent: {
      title: "What Our Customers Say",
      testimonialText: "Amazing quality and fast shipping!",
      testimonialAuthor: "Happy Customer"
    }
  },
  {
    id: "trust-badges",
    type: "trust-badges",
    label: "Trust Badges",
    icon: Award,
    description: "Security and trust indicators",
    category: "social",
    defaultContent: {
      badges: ["Free Shipping", "Secure Payment", "30-Day Returns"]
    }
  },
  
  // Marketing sections
  {
    id: "newsletter",
    type: "newsletter",
    label: "Newsletter",
    icon: Mail,
    description: "Email signup form",
    category: "marketing",
    defaultContent: {
      title: "Stay Updated",
      subtitle: "Subscribe for exclusive offers and updates"
    }
  },
  {
    id: "announcement",
    type: "announcement",
    label: "Announcement Bar",
    icon: Zap,
    description: "Top banner for promotions",
    category: "marketing",
    defaultContent: {
      text: "🎉 Free shipping on orders over $50!"
    }
  }
];

export const SECTION_CATEGORIES = [
  { id: "essential", label: "Essential", icon: Sparkles },
  { id: "content", label: "Content", icon: Type },
  { id: "social", label: "Social Proof", icon: Users },
  { id: "marketing", label: "Marketing", icon: Zap }
] as const;
