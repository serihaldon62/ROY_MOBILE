import WorkflowGuideTemplate, { WorkflowStep, PersonaConfig } from "@/components/workflow/WorkflowGuideTemplate";
import { 
  Store, 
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
  personaName: "Priya",
  personaTitle: "Store Owner",
  personaIcon: Store,
  tagline: "Your Local Store, Now Global",
  heroDescription: "Follow Priya, owner of a traditional handicraft store in Jaipur, as she expands her local business to customers worldwide using GrowGlobal's digital platform.",
  successStats: {
    stat1: { value: "₹2,50,000", label: "Monthly Revenue" },
    stat2: { value: "340", label: "Orders Shipped" },
    stat3: { value: "890", label: "GLL Points" },
    stat4: { value: "5", label: "Countries Reached" }
  },
  successQuote: "My grandmother's handicraft techniques are now reaching customers in Europe and America. GrowGlobal made the impossible possible for a small store like mine!",
  footerNote: "This workflow guide was created to demonstrate the platform's capabilities for traditional store owners going digital."
};

const steps: WorkflowStep[] = [
  {
    id: 1,
    title: "Easy Login & Registration",
    icon: LogIn,
    color: "from-blue-500 to-blue-600",
    description: "Priya, who runs a traditional block-printing shop, discovers GrowGlobal through a friend. Despite limited tech experience, she finds the signup process surprisingly simple.",
    benefits: [
      "Simple Google Sign-in option",
      "Hindi language support available",
      "Mobile-friendly interface",
      "Step-by-step guidance"
    ],
    userStory: "Priya clicks 'Sign in with Google' on her phone and is ready to go in seconds. No complicated forms - just her existing Google account!"
  },
  {
    id: 2,
    title: "AI Store Setup",
    icon: Sparkles,
    color: "from-purple-500 to-purple-600",
    description: "The AI wizard helps Priya create a beautiful online presence for her handicraft store, understanding her traditional business style.",
    benefits: [
      "AI understands traditional crafts",
      "Generates authentic descriptions",
      "Creates culturally relevant branding",
      "Suggests product categories"
    ],
    userStory: "Priya types 'Rang-e-Jaipur Handicrafts' and describes her block-printed textiles. The AI creates a beautiful store with colors inspired by Rajasthani heritage!"
  },
  {
    id: 3,
    title: "Product Catalog",
    icon: Package,
    color: "from-green-500 to-green-600",
    description: "Photograph products with your phone and let AI create compelling descriptions that honor the craft tradition.",
    benefits: [
      "Phone photography tips",
      "AI writes culturally rich descriptions",
      "Heritage craft highlighting",
      "Size and material specifications",
      "Artisan story integration"
    ],
    userStory: "Priya photographs her hand-blocked dupattas. The AI writes: 'Handcrafted in Jaipur using 200-year-old wooden blocks, each piece tells a story of tradition.' Perfect!"
  },
  {
    id: 4,
    title: "Order Management",
    icon: ShoppingCart,
    color: "from-orange-500 to-orange-600",
    description: "Manage orders from local and international customers with integrated shipping partner support.",
    benefits: [
      "Real-time order notifications",
      "Local courier integration",
      "International shipping support",
      "COD option for India",
      "WhatsApp order updates"
    ],
    userStory: "Priya gets an order from Germany! She packages the hand-printed tablecloth, enters the DHL tracking number, and the customer receives updates in real-time."
  },
  {
    id: 5,
    title: "GST Invoicing",
    icon: FileText,
    color: "from-teal-500 to-teal-600",
    description: "Automatic GST-compliant invoices for every sale, simplifying tax compliance for small businesses.",
    benefits: [
      "Auto-generated GST invoices",
      "HSN code integration",
      "E-invoicing ready",
      "Monthly GST reports",
      "Export-friendly formats"
    ],
    userStory: "Every sale automatically generates a GST-compliant invoice with Priya's GSTIN. Her CA is impressed with how organized everything is at tax time!"
  },
  {
    id: 6,
    title: "Customer Communication",
    icon: Mail,
    color: "from-pink-500 to-pink-600",
    description: "Stay connected with customers via WhatsApp and email - in their preferred language.",
    benefits: [
      "WhatsApp Business integration",
      "Multi-language email templates",
      "Shipping notifications",
      "Festival greetings automation",
      "Customer feedback collection"
    ],
    userStory: "When shipments go out, customers automatically receive WhatsApp messages with tracking. Priya also sends Diwali greetings to all past customers!"
  },
  {
    id: 7,
    title: "AI Business Helper",
    icon: Bot,
    color: "from-indigo-500 to-indigo-600",
    description: "Get AI advice on pricing, inventory, and seasonal trends specific to handicraft businesses.",
    benefits: [
      "Festival season predictions",
      "Inventory recommendations",
      "Pricing suggestions",
      "Export market insights",
      "Available in Hindi"
    ],
    userStory: "Priya asks: 'What should I stock for Diwali?' The AI suggests increasing table runners and cushion covers by 200% - they sell out completely!"
  },
  {
    id: 8,
    title: "Sales Reports",
    icon: BarChart3,
    color: "from-cyan-500 to-cyan-600",
    description: "Understand which products sell best, when customers buy, and which markets to focus on.",
    benefits: [
      "Bestseller tracking",
      "Seasonal trend analysis",
      "Geographic insights",
      "Profit margin calculations",
      "Simple visual reports"
    ],
    userStory: "Priya's analytics show that blue block-prints sell 40% more than other colors. She adjusts her production and doubles her margins!"
  },
  {
    id: 9,
    title: "Find Bulk Buyers",
    icon: Users,
    color: "from-amber-500 to-amber-600",
    description: "Discover boutiques, interior designers, and retailers who might want to stock your products.",
    benefits: [
      "Boutique discovery",
      "Interior designer outreach",
      "Trade show connections",
      "Bulk order inquiries",
      "B2B pricing support"
    ],
    userStory: "AI finds 15 interior design studios in Mumbai interested in Rajasthani textiles. Priya contacts them and lands a bulk order of 200 cushion covers!"
  },
  {
    id: 10,
    title: "Loyalty Rewards",
    icon: Wallet,
    color: "from-yellow-500 to-yellow-600",
    description: "Earn GLL points for running your store and unlock benefits as you grow.",
    benefits: [
      "Points for every sale",
      "Bonus for new products",
      "Festival sale bonuses",
      "Free premium features",
      "Priority support access"
    ],
    userStory: "Priya has earned 890 GLL points! She uses them to get priority customer support and early access to the live selling feature."
  },
  {
    id: 11,
    title: "Live Craft Demos",
    icon: Video,
    color: "from-red-500 to-red-600",
    description: "Show customers how products are made with live demonstrations of traditional techniques.",
    benefits: [
      "Live craft demonstrations",
      "Behind-the-scenes tours",
      "Customer Q&A sessions",
      "Real-time selling",
      "Build authenticity"
    ],
    userStory: "Priya goes live showing the block-printing process. 150 people watch in amazement - 25 of them buy products right during the stream!"
  },
  {
    id: 12,
    title: "Craft Story Reels",
    icon: Film,
    color: "from-rose-500 to-rose-600",
    description: "Share the stories behind your crafts in short, engaging videos that customers love.",
    benefits: [
      "Artisan story videos",
      "Process showcases",
      "Cultural heritage content",
      "Product use ideas",
      "Festival specials"
    ],
    userStory: "Priya shares a reel of her 80-year-old mother doing block printing. It goes viral with 10,000 views and brings 50 new customers!"
  },
  {
    id: 13,
    title: "Reseller Network",
    icon: UserPlus,
    color: "from-emerald-500 to-emerald-600",
    description: "Let boutique owners and influencers sell your products and earn commissions.",
    benefits: [
      "Boutique partnerships",
      "Influencer collaborations",
      "Automatic commission tracking",
      "Multi-level distribution",
      "Partner store pages"
    ],
    userStory: "A Delhi boutique joins as an affiliate and promotes Priya's products to their clientele. They earn 10% on every sale - win-win!"
  },
  {
    id: 14,
    title: "Payment Collection",
    icon: CreditCard,
    color: "from-slate-500 to-slate-600",
    description: "Accept UPI, cards, and international payments with automatic settlements to your bank.",
    benefits: [
      "UPI payments",
      "Credit/debit cards",
      "International cards",
      "Cash on delivery",
      "Weekly bank settlements"
    ],
    userStory: "Priya receives UPI payments from India, card payments from abroad, and COD for local customers. All funds settle to her bank automatically!"
  },
  {
    id: 15,
    title: "Artisan Well-Being",
    icon: Heart,
    color: "from-violet-500 to-violet-600",
    description: "Take care of yourself while running your business with built-in wellness and mindfulness tools.",
    benefits: [
      "Morning motivation",
      "Stress relief exercises",
      "Business affirmations",
      "Work-life balance tips",
      "Cultural wellness content"
    ],
    userStory: "After a busy festival season, Priya uses the well-being section for some calm meditation and motivational flashcards. She feels recharged and grateful!"
  }
];

const StoreOwnerGuide = () => {
  return <WorkflowGuideTemplate persona={persona} steps={steps} />;
};

export default StoreOwnerGuide;
