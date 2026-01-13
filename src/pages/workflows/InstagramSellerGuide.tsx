import WorkflowGuideTemplate, { WorkflowStep, PersonaConfig } from "@/components/workflow/WorkflowGuideTemplate";
import { 
  Camera, 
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
  personaName: "Ananya",
  personaTitle: "Instagram Seller",
  personaIcon: Camera,
  tagline: "From DMs to Automated Sales",
  heroDescription: "Follow Ananya, a fashion influencer selling through Instagram DMs, as she transforms her chaotic DM-based business into a professional, automated e-commerce operation.",
  successStats: {
    stat1: { value: "₹4,50,000", label: "Monthly Revenue" },
    stat2: { value: "580", label: "Orders/Month" },
    stat3: { value: "750", label: "GLL Points" },
    stat4: { value: "85%", label: "Time Saved" }
  },
  successQuote: "I used to spend 6 hours daily answering 'price?' DMs. Now customers buy directly from my store link. I have time to create content and actually grow my brand!",
  footerNote: "This workflow guide was created to demonstrate the platform's capabilities for Instagram sellers and social commerce businesses."
};

const steps: WorkflowStep[] = [
  {
    id: 1,
    title: "Instagram-Friendly Signup",
    icon: LogIn,
    color: "from-blue-500 to-blue-600",
    description: "Ananya, tired of answering 200 'price?' DMs daily, discovers GrowGlobal. She signs up directly from her phone between posting stories.",
    benefits: [
      "Mobile-first experience",
      "Quick Google signup",
      "Link in bio ready",
      "Instagram aesthetic themes",
      "Story-sharing integration"
    ],
    userStory: "Between shooting content, Ananya signs up in 30 seconds on her phone. She's immediately excited to add her 'Link in Bio' store!"
  },
  {
    id: 2,
    title: "Aesthetic Store Creation",
    icon: Sparkles,
    color: "from-purple-500 to-purple-600",
    description: "AI creates a store that matches Ananya's Instagram aesthetic perfectly.",
    benefits: [
      "Instagram-inspired themes",
      "Color palette matching",
      "Grid-style product display",
      "Story highlight integration ideas",
      "Bio link optimization"
    ],
    userStory: "Ananya enters her Instagram handle. AI pulls her aesthetic - soft pinks and minimalist vibes - and creates a store that looks like an extension of her feed!"
  },
  {
    id: 3,
    title: "Photo-to-Product Magic",
    icon: Package,
    color: "from-green-500 to-green-600",
    description: "Turn Instagram photos into professional product listings instantly.",
    benefits: [
      "Direct Instagram import",
      "Background removal",
      "AI product descriptions",
      "Size chart templates",
      "Color variant creation"
    ],
    userStory: "Ananya imports her latest outfit photos from Instagram. AI removes backgrounds, writes trendy descriptions, and creates size variants. 10 products listed in 5 minutes!"
  },
  {
    id: 4,
    title: "Goodbye DM Orders",
    icon: ShoppingCart,
    color: "from-orange-500 to-orange-600",
    description: "Customers click 'Shop Now' in bio and buy directly - no more screenshot orders and payment confusion.",
    benefits: [
      "Direct checkout links",
      "No DM negotiations",
      "Automatic inventory sync",
      "Order confirmation messages",
      "Payment before shipping"
    ],
    userStory: "Ananya posts a new outfit. Instead of 150 DMs asking 'price?', customers click the link in bio and checkout. She just packs orders - no message chaos!"
  },
  {
    id: 5,
    title: "Professional Receipts",
    icon: FileText,
    color: "from-teal-500 to-teal-600",
    description: "Every customer gets a professional invoice - building trust and legitimacy.",
    benefits: [
      "Branded invoices",
      "Digital receipts via email",
      "Professional appearance",
      "Tax compliance",
      "Return policy included"
    ],
    userStory: "Customers receive beautiful invoices with Ananya's branding. They share on stories, tagging her - free marketing with every sale!"
  },
  {
    id: 6,
    title: "Automated DMs",
    icon: Mail,
    color: "from-pink-500 to-pink-600",
    description: "Set up automated responses for common questions and order updates.",
    benefits: [
      "Auto-reply to 'price?' DMs",
      "Order tracking links",
      "Shipping notifications",
      "Review requests",
      "New drop alerts"
    ],
    userStory: "When someone DMs 'price?', they automatically get a link to the store. Ananya's response time: instant. Her stress level: zero!"
  },
  {
    id: 7,
    title: "Content Ideas AI",
    icon: Bot,
    color: "from-indigo-500 to-indigo-600",
    description: "AI suggests content ideas, trending hashtags, and best posting times based on your niche.",
    benefits: [
      "Trending content ideas",
      "Hashtag recommendations",
      "Best posting times",
      "Caption suggestions",
      "Competitor analysis"
    ],
    userStory: "Ananya asks: 'What content should I post this week?' AI suggests trending reel formats in fashion niche and provides ready-to-use captions!"
  },
  {
    id: 8,
    title: "Influencer Analytics",
    icon: BarChart3,
    color: "from-cyan-500 to-cyan-600",
    description: "Understand which posts drive sales, which products perform best, and where your customers come from.",
    benefits: [
      "Post-to-sale tracking",
      "Story swipe-up analytics",
      "Follower-to-customer conversion",
      "Product popularity rankings",
      "Best content times"
    ],
    userStory: "Analytics show that Ananya's 'Get Ready With Me' reels convert 5x better than flat-lays. She doubles down on GRWM content!"
  },
  {
    id: 9,
    title: "Brand Collaborations",
    icon: Users,
    color: "from-amber-500 to-amber-600",
    description: "Find brands looking for influencers and manage collaboration opportunities.",
    benefits: [
      "Brand discovery",
      "Media kit generation",
      "Collaboration tracking",
      "Rate card management",
      "Campaign analytics"
    ],
    userStory: "AI identifies 20 fashion brands looking for micro-influencers. Ananya pitches them with her auto-generated media kit and lands 3 paid collaborations!"
  },
  {
    id: 10,
    title: "Creator Rewards",
    icon: Wallet,
    color: "from-yellow-500 to-yellow-600",
    description: "Earn GLL points for growing your store and engaging with the platform.",
    benefits: [
      "Points for each sale",
      "Content creation bonuses",
      "Viral reel rewards",
      "Referral points",
      "Platform perks"
    ],
    userStory: "Ananya's viral reel brings 100 new customers. She earns bonus GLL points and unlocks the premium analytics feature!"
  },
  {
    id: 11,
    title: "Live Shopping Shows",
    icon: Video,
    color: "from-red-500 to-red-600",
    description: "Host live shopping events that feel like an Instagram Live but with built-in checkout.",
    benefits: [
      "Try-on live sessions",
      "Real-time Q&A",
      "Flash discounts",
      "Viewer engagement",
      "Multi-platform streaming"
    ],
    userStory: "Ananya goes live trying on new arrivals. 200 followers watch, asking questions. She offers 'live-only' 20% discount - 45 sales in one hour!"
  },
  {
    id: 12,
    title: "Shoppable Reels",
    icon: Film,
    color: "from-rose-500 to-rose-600",
    description: "Create shoppable video content that can be embedded in your store and shared on social.",
    benefits: [
      "Outfit video reels",
      "Product tagging",
      "Transition videos",
      "Haul content",
      "Style tip videos"
    ],
    userStory: "Ananya creates a transition reel showing 5 outfits. Each is tagged and shoppable. It gets 50K views and generates 120 sales!"
  },
  {
    id: 13,
    title: "Influencer Affiliates",
    icon: UserPlus,
    color: "from-emerald-500 to-emerald-600",
    description: "Let your followers become affiliates and earn while they promote your products.",
    benefits: [
      "Follower ambassador program",
      "Unique discount codes",
      "Commission tracking",
      "Content sharing rewards",
      "Community building"
    ],
    userStory: "Ananya's loyal followers join her ambassador program. They share her products with their followers and earn 10% on each sale. Win-win!"
  },
  {
    id: 14,
    title: "Simple Payments",
    icon: CreditCard,
    color: "from-slate-500 to-slate-600",
    description: "Accept UPI, cards, and more - no more 'payment sent' screenshot confusion.",
    benefits: [
      "UPI instant payments",
      "Card payments",
      "Payment confirmation automatic",
      "No fake payment scams",
      "Weekly settlements"
    ],
    userStory: "No more checking bank statements for 'payment sent' claims. Ananya sees all payments in real-time, confirmed and ready to ship!"
  },
  {
    id: 15,
    title: "Creator Self-Care",
    icon: Heart,
    color: "from-violet-500 to-violet-600",
    description: "Content creation burnout is real. Built-in wellness tools help maintain creativity and energy.",
    benefits: [
      "Content break reminders",
      "Creativity meditation",
      "Positive affirmations",
      "Burnout prevention tips",
      "Community support"
    ],
    userStory: "After a week of intense content creation, Ananya uses the wellness section for a creative recharge. She comes back with fresh ideas and renewed energy!"
  }
];

const InstagramSellerGuide = () => {
  return <WorkflowGuideTemplate persona={persona} steps={steps} />;
};

export default InstagramSellerGuide;
