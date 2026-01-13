import WorkflowGuideTemplate, { WorkflowStep, PersonaConfig } from "@/components/workflow/WorkflowGuideTemplate";
import { 
  ShoppingBag, 
  LogIn, 
  Sparkles, 
  Package, 
  ShoppingCart, 
  FileText, 
  Mail, 
  Bot, 
  BarChart3, 
  Users, 
  Wallet, 
  Video, 
  Film, 
  UserPlus, 
  CreditCard, 
  Heart
} from "lucide-react";

const persona: PersonaConfig = {
  personaName: "Rahul",
  personaTitle: "E-commerce Merchant",
  personaIcon: ShoppingBag,
  tagline: "Scale Your E-commerce Empire",
  heroDescription: "Follow Rahul, an ambitious entrepreneur who migrated from traditional e-commerce platforms to GrowGlobal, and watch his profit margins soar with AI-powered automation.",
  successStats: {
    stat1: { value: "₹8,50,000", label: "Monthly Revenue" },
    stat2: { value: "1,240", label: "Orders/Month" },
    stat3: { value: "1,200", label: "GLL Points" },
    stat4: { value: "12%", label: "Higher Margins" }
  },
  successQuote: "I was paying 25% to marketplace platforms. GrowGlobal's 8% fee and AI tools increased my profit margin by 12%. Plus, I own my customer data now!",
  footerNote: "This workflow guide was created to demonstrate the platform's capabilities for e-commerce merchants and online sellers."
};

const steps: WorkflowStep[] = [
  {
    id: 1,
    title: "Quick Migration",
    icon: LogIn,
    color: "from-blue-500 to-blue-600",
    description: "Rahul, frustrated with high platform fees on other marketplaces, discovers GrowGlobal. The migration process is seamless.",
    benefits: [
      "Import products from CSV",
      "Migrate from Shopify/WooCommerce",
      "Preserve product images",
      "Customer data import",
      "SEO settings transfer"
    ],
    userStory: "Rahul exports his 500 products from his old platform and imports them into GrowGlobal in under an hour. All images, descriptions, and variants preserved!"
  },
  {
    id: 2,
    title: "AI Store Optimization",
    icon: Sparkles,
    color: "from-purple-500 to-purple-600",
    description: "AI analyzes Rahul's catalog and suggests improvements for better conversion rates.",
    benefits: [
      "AI product description enhancement",
      "SEO-optimized titles",
      "Category optimization",
      "Cross-sell suggestions",
      "Pricing recommendations"
    ],
    userStory: "The AI reviews Rahul's catalog and rewrites 200 product descriptions with better keywords. His search visibility increases by 40%!"
  },
  {
    id: 3,
    title: "Bulk Inventory Management",
    icon: Package,
    color: "from-green-500 to-green-600",
    description: "Manage thousands of SKUs with bulk editing, low-stock alerts, and supplier integration.",
    benefits: [
      "Bulk price updates",
      "Variant management",
      "Low-stock automation",
      "Supplier reorder alerts",
      "Barcode/SKU system"
    ],
    userStory: "Rahul increases all prices by 5% across 500 products with one click. He sets low-stock alerts at 10 units - never runs out of bestsellers again!"
  },
  {
    id: 4,
    title: "High-Volume Orders",
    icon: ShoppingCart,
    color: "from-orange-500 to-orange-600",
    description: "Process hundreds of orders daily with bulk actions, automated status updates, and carrier integrations.",
    benefits: [
      "Bulk order processing",
      "Multi-carrier shipping",
      "Automated AWB generation",
      "Priority queue for express",
      "Return/exchange workflow"
    ],
    userStory: "Rahul processes 80 orders in 15 minutes using bulk actions. Shipping labels auto-print, and customers get instant tracking updates!"
  },
  {
    id: 5,
    title: "Professional Invoicing",
    icon: FileText,
    color: "from-teal-500 to-teal-600",
    description: "Auto-generate GST invoices for every order with customizable templates and tax reporting.",
    benefits: [
      "Bulk invoice generation",
      "GST filing reports",
      "E-invoice compliance",
      "Credit note automation",
      "Multi-state GST handling"
    ],
    userStory: "End of month: Rahul downloads all 1,200 invoices in one ZIP file. His GST filing takes 30 minutes instead of 3 days!"
  },
  {
    id: 6,
    title: "Marketing Automation",
    icon: Mail,
    color: "from-pink-500 to-pink-600",
    description: "Set up email and WhatsApp campaigns that run automatically based on customer behavior.",
    benefits: [
      "Abandoned cart recovery",
      "Post-purchase sequences",
      "Review request automation",
      "Re-engagement campaigns",
      "Flash sale broadcasts"
    ],
    userStory: "Rahul's abandoned cart emails recover ₹1,50,000/month in lost sales. WhatsApp broadcasts for flash sales get 45% open rates!"
  },
  {
    id: 7,
    title: "AI Business Intelligence",
    icon: Bot,
    color: "from-indigo-500 to-indigo-600",
    description: "Get deep insights into your business performance, customer behavior, and market trends.",
    benefits: [
      "Demand forecasting",
      "Customer segmentation",
      "Profit analysis by product",
      "Competitor monitoring",
      "Trend predictions"
    ],
    userStory: "Rahul asks: 'Which products should I stock for summer?' AI analyzes 2 years of data and predicts his top 20 sellers with 85% accuracy!"
  },
  {
    id: 8,
    title: "Advanced Analytics",
    icon: BarChart3,
    color: "from-cyan-500 to-cyan-600",
    description: "Dashboard with real-time metrics, cohort analysis, and customizable reports.",
    benefits: [
      "Real-time sales dashboard",
      "Cohort analysis",
      "Customer lifetime value",
      "Traffic source tracking",
      "Custom report builder"
    ],
    userStory: "Rahul's dashboard shows that customers from Instagram have 3x higher LTV. He doubles his Instagram ad budget and sees 2x ROI!"
  },
  {
    id: 9,
    title: "B2B Lead Generation",
    icon: Users,
    color: "from-amber-500 to-amber-600",
    description: "Find retailers and distributors who might want to stock your products.",
    benefits: [
      "Retailer discovery",
      "Distributor outreach",
      "Bulk pricing tiers",
      "B2B order portal",
      "Trade partner management"
    ],
    userStory: "AI finds 50 retailers in tier-2 cities looking for Rahul's product category. He signs 8 distribution deals, adding ₹3,00,000/month in B2B revenue!"
  },
  {
    id: 10,
    title: "Loyalty Program",
    icon: Wallet,
    color: "from-yellow-500 to-yellow-600",
    description: "GLL rewards grow your business while unlocking premium features.",
    benefits: [
      "High-volume seller bonuses",
      "Milestone rewards",
      "Premium feature access",
      "Priority support",
      "Beta feature access"
    ],
    userStory: "With 1,200 GLL points, Rahul unlocks the Advanced Analytics suite and priority customer support. His business runs smoother than ever!"
  },
  {
    id: 11,
    title: "Live Shopping Events",
    icon: Video,
    color: "from-red-500 to-red-600",
    description: "Host flash sales and product launches with live video shopping.",
    benefits: [
      "Flash sale countdowns",
      "Real-time inventory updates",
      "Instant checkout",
      "Influencer co-hosting",
      "Replay with shopping links"
    ],
    userStory: "Rahul hosts a 'Mega Monday' live sale. 500 viewers, ₹2,50,000 in sales in 2 hours, with live discounts creating FOMO!"
  },
  {
    id: 12,
    title: "Product Reels",
    icon: Film,
    color: "from-rose-500 to-rose-600",
    description: "Create engaging short videos showcasing products in action.",
    benefits: [
      "Product demos",
      "User testimonial reels",
      "Unboxing videos",
      "Style guides",
      "Trending format templates"
    ],
    userStory: "Rahul's product demo reels get 50,000 views. He embeds them on product pages - conversion rate jumps 25%!"
  },
  {
    id: 13,
    title: "Affiliate Army",
    icon: UserPlus,
    color: "from-emerald-500 to-emerald-600",
    description: "Build a network of affiliates who promote your products across the internet.",
    benefits: [
      "Custom commission tiers",
      "Performance leaderboards",
      "Promotional asset library",
      "Multi-level tracking",
      "Automated payouts"
    ],
    userStory: "Rahul has 45 active affiliates driving 30% of his traffic. Top affiliates earn ₹50,000/month while growing his business!"
  },
  {
    id: 14,
    title: "Multi-Payment Gateway",
    icon: CreditCard,
    color: "from-slate-500 to-slate-600",
    description: "Accept all payment methods with smart routing for best success rates.",
    benefits: [
      "Payment gateway rotation",
      "Smart failure recovery",
      "EMI options",
      "International payments",
      "Real-time settlement"
    ],
    userStory: "Rahul's payment success rate increases from 85% to 97% with smart gateway routing. That's ₹1,00,000/month saved in failed payments!"
  },
  {
    id: 15,
    title: "Entrepreneur Wellness",
    icon: Heart,
    color: "from-violet-500 to-violet-600",
    description: "Running a high-volume business is stressful. Built-in tools help maintain balance.",
    benefits: [
      "Stress management tools",
      "Quick meditation breaks",
      "Productivity techniques",
      "Success mindset content",
      "Entrepreneur community"
    ],
    userStory: "After a hectic sale day, Rahul uses the Pomodoro timer and breathing exercises. 15 minutes later, he's focused and ready for the next day's planning!"
  }
];

const EcommerceGuide = () => {
  return <WorkflowGuideTemplate persona={persona} steps={steps} />;
};

export default EcommerceGuide;
