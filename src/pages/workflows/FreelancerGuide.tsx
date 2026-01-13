import WorkflowGuideTemplate, { WorkflowStep, PersonaConfig } from "@/components/workflow/WorkflowGuideTemplate";
import { 
  Briefcase, 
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
  personaName: "Alex",
  personaTitle: "Freelancer",
  personaIcon: Briefcase,
  tagline: "From Freelancer to Entrepreneur",
  heroDescription: "Follow Alex, a talented graphic designer and freelancer, as they transform their service-based business into a scalable digital product empire using GrowGlobal's powerful platform.",
  successStats: {
    stat1: { value: "€12,000", label: "Monthly Revenue" },
    stat2: { value: "89", label: "Digital Products Sold" },
    stat3: { value: "520", label: "GLL Points" },
    stat4: { value: "15", label: "Repeat Clients" }
  },
  successQuote: "GrowGlobal helped me productize my skills. Now I sell design templates while I sleep, and my AI assistant handles customer queries. It's passive income done right!",
  footerNote: "This workflow guide was created to demonstrate the platform's capabilities for freelancers and service professionals."
};

const steps: WorkflowStep[] = [
  {
    id: 1,
    title: "Easy Login & Registration",
    icon: LogIn,
    color: "from-blue-500 to-blue-600",
    description: "Alex, a busy freelance graphic designer, discovers GrowGlobal while looking for ways to sell design templates. The registration process is quick and simple.",
    benefits: [
      "One-click Google Sign-in for instant access",
      "Secure email/password registration",
      "Multi-language support for global clients",
      "Professional landing page showcasing capabilities"
    ],
    userStory: "Between client projects, Alex signs up in 30 seconds using Google. No forms to fill, no delays - ready to start building a passive income stream immediately."
  },
  {
    id: 2,
    title: "AI-Powered Store Creation",
    icon: Sparkles,
    color: "from-purple-500 to-purple-600",
    description: "Alex uses the AI Rollup Wizard to create a professional storefront for selling design templates, UI kits, and digital downloads.",
    benefits: [
      "AI generates compelling product descriptions",
      "Custom logo creation for brand identity",
      "Professional store layout in minutes",
      "Automatic SEO optimization for discoverability"
    ],
    userStory: "Alex enters 'DesignByAlex' and selects 'Digital Products & Templates'. The AI creates a stunning portfolio-style store with a modern logo and catchy tagline: 'Premium Designs, Instant Download'."
  },
  {
    id: 3,
    title: "Digital Product Management",
    icon: Package,
    color: "from-green-500 to-green-600",
    description: "Upload and manage digital templates, UI kits, fonts, and design resources with automatic delivery to customers.",
    benefits: [
      "Instant digital product delivery",
      "Multiple file format support (PSD, AI, Figma)",
      "Preview images and mockups",
      "Version control for product updates",
      "Bundle products for higher value"
    ],
    userStory: "Alex uploads a Social Media Template Pack with 50 designs. The AI writes: 'Transform your social media presence with these stunning, editable templates.' Price: €49, already earning while sleeping!"
  },
  {
    id: 4,
    title: "Automated Order Fulfillment",
    icon: ShoppingCart,
    color: "from-orange-500 to-orange-600",
    description: "Digital products are delivered automatically. Alex focuses on creating while GrowGlobal handles the sales process.",
    benefits: [
      "Instant download links after purchase",
      "Automated thank-you emails",
      "Customer purchase history tracking",
      "No manual intervention needed",
      "Download limit controls"
    ],
    userStory: "A client in Japan buys Alex's template pack at 3 AM. They receive instant access while Alex is asleep. Wake up to €49 earned and a happy customer review!"
  },
  {
    id: 5,
    title: "Professional Invoicing",
    icon: FileText,
    color: "from-teal-500 to-teal-600",
    description: "Automatic invoice generation for every sale, with VAT/tax support for European freelancers.",
    benefits: [
      "EU VAT compliant invoicing",
      "Customizable invoice templates",
      "Multi-currency support",
      "Export for accounting software",
      "Professional branding on invoices"
    ],
    userStory: "Every sale generates a professional invoice with Alex's branding and VAT number. Perfect for tax season - all records organized and downloadable."
  },
  {
    id: 6,
    title: "Client Communication",
    icon: Mail,
    color: "from-pink-500 to-pink-600",
    description: "Automated emails keep customers informed, while WhatsApp integration enables personal touch when needed.",
    benefits: [
      "Purchase confirmation emails",
      "Product update notifications",
      "Custom email branding",
      "WhatsApp for VIP clients",
      "Drip campaigns for engagement"
    ],
    userStory: "When Alex updates the template pack, all previous buyers automatically receive an email with the new download link. Happy customers, zero extra work."
  },
  {
    id: 7,
    title: "AI Business Advisor",
    icon: Bot,
    color: "from-indigo-500 to-indigo-600",
    description: "Get AI-powered insights on pricing, marketing, and product development specifically for freelance businesses.",
    benefits: [
      "Pricing optimization suggestions",
      "Market trend analysis",
      "Competitor research insights",
      "Product idea validation",
      "Marketing strategy recommendations"
    ],
    userStory: "Alex asks: 'What should I create next?' The AI analyzes sales data and responds: 'Instagram Reel templates are trending. Your style would work well - expected €200/month revenue.'"
  },
  {
    id: 8,
    title: "Revenue Analytics",
    icon: BarChart3,
    color: "from-cyan-500 to-cyan-600",
    description: "Track earnings, bestsellers, and customer demographics to make data-driven decisions.",
    benefits: [
      "Real-time revenue tracking",
      "Bestseller identification",
      "Geographic sales breakdown",
      "Conversion rate optimization",
      "Monthly/yearly reports"
    ],
    userStory: "Alex's dashboard shows that UI kits sell 3x more than icon packs. Time to focus on creating more UI kits and bundling them with bonuses!"
  },
  {
    id: 9,
    title: "Lead Generation",
    icon: Users,
    color: "from-amber-500 to-amber-600",
    description: "Find agencies, startups, and businesses that might need custom design work alongside template purchases.",
    benefits: [
      "AI-powered prospect discovery",
      "LinkedIn integration for outreach",
      "Email sequence automation",
      "Lead scoring and tracking",
      "CRM-style management"
    ],
    userStory: "Alex finds 20 startup founders on LinkedIn who might need branding. Sends personalized outreach and lands 3 custom logo projects at €500 each!"
  },
  {
    id: 10,
    title: "GLL Rewards",
    icon: Wallet,
    color: "from-yellow-500 to-yellow-600",
    description: "Earn loyalty points for every action - use them for premium features and platform benefits.",
    benefits: [
      "Points for every sale",
      "Bonus for product launches",
      "Referral rewards",
      "Redeem for premium features",
      "Exclusive early access"
    ],
    userStory: "Alex has earned 520 GLL points in one month - enough to unlock priority support and early access to new AI features!"
  },
  {
    id: 11,
    title: "Live Design Sessions",
    icon: Video,
    color: "from-red-500 to-red-600",
    description: "Host live design tutorials and sell products in real-time to engaged audiences.",
    benefits: [
      "Screen sharing for tutorials",
      "Real-time Q&A with viewers",
      "Flash sales during streams",
      "Build community engagement",
      "Record for future content"
    ],
    userStory: "Alex goes live showing how to use a new template pack. 67 designers watch, 12 buy the pack live, and the recording becomes a YouTube tutorial!"
  },
  {
    id: 12,
    title: "Portfolio Reels",
    icon: Film,
    color: "from-rose-500 to-rose-600",
    description: "Showcase design work in short, engaging video format to attract more customers.",
    benefits: [
      "Time-lapse design videos",
      "Before/after showcases",
      "Product demonstrations",
      "Increase store engagement",
      "Cross-promote on social"
    ],
    userStory: "Alex uploads a 30-second time-lapse of creating a logo. It gets 2,000 views and drives 15 new template sales!"
  },
  {
    id: 13,
    title: "Affiliate Network",
    icon: UserPlus,
    color: "from-emerald-500 to-emerald-600",
    description: "Let design bloggers and YouTubers promote templates and earn commissions on sales.",
    benefits: [
      "Customizable commission rates",
      "Unique tracking links",
      "Real-time performance stats",
      "Automated payouts",
      "Partner recruitment tools"
    ],
    userStory: "A popular design YouTuber joins Alex's affiliate program. They feature the template pack in a tutorial - 45 sales in one week through their link!"
  },
  {
    id: 14,
    title: "Global Payments",
    icon: CreditCard,
    color: "from-slate-500 to-slate-600",
    description: "Accept payments from clients worldwide with automatic currency conversion and secure processing.",
    benefits: [
      "Multi-currency support",
      "Stripe integration",
      "PayPal option",
      "Low transaction fees",
      "Instant settlement options"
    ],
    userStory: "Alex sells to clients in USA, UK, and India - all paying in their local currency. Funds arrive in EUR, ready to withdraw anytime."
  },
  {
    id: 15,
    title: "Work-Life Balance",
    icon: Heart,
    color: "from-violet-500 to-violet-600",
    description: "Built-in wellness tools help freelancers avoid burnout and maintain creativity.",
    benefits: [
      "Pomodoro timer for focus",
      "Break reminders",
      "Meditation for creativity blocks",
      "Motivational content",
      "Work-life balance tips"
    ],
    userStory: "After a creative block, Alex uses the 5-minute breathing exercise and motivational flashcards. Refreshed and inspired to create the next bestselling template!"
  }
];

const FreelancerGuide = () => {
  return <WorkflowGuideTemplate persona={persona} steps={steps} />;
};

export default FreelancerGuide;
