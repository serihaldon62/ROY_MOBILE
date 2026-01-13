import WorkflowGuideTemplate, { WorkflowStep, PersonaConfig } from "@/components/workflow/WorkflowGuideTemplate";
import { 
  Megaphone, 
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
  personaName: "Vikram",
  personaTitle: "Digital Marketer",
  personaIcon: Megaphone,
  tagline: "Monetize Your Marketing Expertise",
  heroDescription: "Follow Vikram, a digital marketing consultant, as he transforms his knowledge into digital products and builds a scalable education business using GrowGlobal.",
  successStats: {
    stat1: { value: "€25,000", label: "Monthly Revenue" },
    stat2: { value: "450", label: "Course Enrollments" },
    stat3: { value: "980", label: "GLL Points" },
    stat4: { value: "35", label: "Countries Reached" }
  },
  successQuote: "I went from trading time for money as a consultant to earning passive income from courses. GrowGlobal's AI helped me productize my expertise in weeks, not months!",
  footerNote: "This workflow guide was created to demonstrate the platform's capabilities for digital marketers and online educators."
};

const steps: WorkflowStep[] = [
  {
    id: 1,
    title: "Expert Onboarding",
    icon: LogIn,
    color: "from-blue-500 to-blue-600",
    description: "Vikram, a successful digital marketing consultant, wants to scale beyond 1-on-1 clients. He discovers GrowGlobal for selling digital courses and templates.",
    benefits: [
      "Quick professional setup",
      "Portfolio integration",
      "LinkedIn-friendly profile",
      "Multi-currency support",
      "Global reach from day one"
    ],
    userStory: "Between client calls, Vikram signs up and connects his LinkedIn. His professional credibility is instantly visible to potential customers!"
  },
  {
    id: 2,
    title: "Knowledge Store Creation",
    icon: Sparkles,
    color: "from-purple-500 to-purple-600",
    description: "AI helps Vikram structure his expertise into sellable digital products and courses.",
    benefits: [
      "Course structure suggestions",
      "Content outline generation",
      "Professional branding",
      "Category optimization",
      "Pricing recommendations"
    ],
    userStory: "Vikram describes his SEO expertise. AI suggests: 'SEO Masterclass Bundle' with 5 modules, recommended price €497, and generates a compelling sales page!"
  },
  {
    id: 3,
    title: "Digital Product Creation",
    icon: Package,
    color: "from-green-500 to-green-600",
    description: "Upload courses, templates, ebooks, and marketing frameworks with automatic delivery.",
    benefits: [
      "Video course hosting",
      "PDF template delivery",
      "Notion template links",
      "Canva template sharing",
      "Bundle creation"
    ],
    userStory: "Vikram uploads his 'Facebook Ads Mastery' course with 20 videos, 15 templates, and a Notion workspace. Customers get instant access upon purchase!"
  },
  {
    id: 4,
    title: "Automated Delivery",
    icon: ShoppingCart,
    color: "from-orange-500 to-orange-600",
    description: "Courses and templates are delivered instantly. Vikram focuses on marketing while fulfillment is automated.",
    benefits: [
      "Instant course access",
      "Drip content scheduling",
      "Access expiration options",
      "Download limits",
      "Student management"
    ],
    userStory: "A marketing agency in Australia buys Vikram's bundle at 3 AM. They're watching Module 1 within seconds - all automated!"
  },
  {
    id: 5,
    title: "Professional Invoicing",
    icon: FileText,
    color: "from-teal-500 to-teal-600",
    description: "Automatic invoices for every sale, with proper tax handling for digital goods globally.",
    benefits: [
      "EU VAT compliance",
      "GST for India sales",
      "Multi-currency invoices",
      "Bulk invoice export",
      "Tax report generation"
    ],
    userStory: "Vikram sells to clients in 35 countries. Each gets a proper invoice with correct tax treatment. His accountant is impressed!"
  },
  {
    id: 6,
    title: "Email Marketing",
    icon: Mail,
    color: "from-pink-500 to-pink-600",
    description: "Build email sequences that nurture leads and convert them into course buyers.",
    benefits: [
      "Lead magnet delivery",
      "Nurture sequences",
      "Launch email campaigns",
      "Webinar promotions",
      "Student onboarding flows"
    ],
    userStory: "Vikram's free 'SEO Checklist' captures 500 leads/month. His 7-email sequence converts 8% to his paid masterclass!"
  },
  {
    id: 7,
    title: "AI Content Assistant",
    icon: Bot,
    color: "from-indigo-500 to-indigo-600",
    description: "AI helps create marketing content, course materials, and sales copy that converts.",
    benefits: [
      "Sales page copy",
      "Email sequence writing",
      "Course script generation",
      "Social media posts",
      "Ad copy suggestions"
    ],
    userStory: "Vikram asks AI to write a sales page for his new course. In 5 minutes, he has compelling copy that outperforms his manually written pages!"
  },
  {
    id: 8,
    title: "Conversion Analytics",
    icon: BarChart3,
    color: "from-cyan-500 to-cyan-600",
    description: "Track every step of the customer journey from ad click to course completion.",
    benefits: [
      "Funnel analytics",
      "Conversion tracking",
      "Revenue attribution",
      "Course completion rates",
      "A/B test results"
    ],
    userStory: "Analytics show that Vikram's LinkedIn ads convert 3x better than Facebook for his B2B courses. He shifts budget and doubles ROI!"
  },
  {
    id: 9,
    title: "Client Acquisition",
    icon: Users,
    color: "from-amber-500 to-amber-600",
    description: "Find businesses and marketers who need training and consulting services.",
    benefits: [
      "Agency lead discovery",
      "Corporate training prospects",
      "Webinar audience building",
      "Speaking opportunity leads",
      "Partnership discovery"
    ],
    userStory: "AI finds 50 marketing agencies that might need team training. Vikram pitches corporate licenses and lands 3 enterprise deals at €5,000 each!"
  },
  {
    id: 10,
    title: "Creator Rewards",
    icon: Wallet,
    color: "from-yellow-500 to-yellow-600",
    description: "Earn GLL points for every sale, course launch, and student success.",
    benefits: [
      "Sales rewards",
      "Course launch bonuses",
      "Review rewards",
      "Referral points",
      "Premium features"
    ],
    userStory: "Vikram's successful course launch earns him 500 bonus GLL points! He uses them to access premium analytics and priority support."
  },
  {
    id: 11,
    title: "Live Workshops",
    icon: Video,
    color: "from-red-500 to-red-600",
    description: "Host live training sessions, Q&As, and workshops with built-in payments.",
    benefits: [
      "Paid webinars",
      "Live Q&A sessions",
      "Workshop recordings",
      "Group coaching calls",
      "Screen sharing"
    ],
    userStory: "Vikram hosts a €99 live workshop on 'LinkedIn Ads Masterclass'. 75 marketers attend, generating €7,425 in 2 hours!"
  },
  {
    id: 12,
    title: "Expert Content",
    icon: Film,
    color: "from-rose-500 to-rose-600",
    description: "Create short educational reels that establish authority and drive course sales.",
    benefits: [
      "Quick tip videos",
      "Case study snippets",
      "Tool tutorials",
      "Strategy breakdowns",
      "Behind-the-scenes"
    ],
    userStory: "Vikram's 60-second 'Google Ads Hack' reel goes viral with 100K views. It drives 200 new course enrollments in one week!"
  },
  {
    id: 13,
    title: "Affiliate Program",
    icon: UserPlus,
    color: "from-emerald-500 to-emerald-600",
    description: "Let other marketers promote your courses and earn commissions.",
    benefits: [
      "30% affiliate commission",
      "JV partner management",
      "Promotional swipe files",
      "Two-tier affiliates",
      "Launch contest management"
    ],
    userStory: "15 marketing influencers promote Vikram's course launch. They earn 30% commission while generating €50,000 in sales in one week!"
  },
  {
    id: 14,
    title: "Global Payments",
    icon: CreditCard,
    color: "from-slate-500 to-slate-600",
    description: "Accept payments from students worldwide with automatic currency conversion.",
    benefits: [
      "Multi-currency checkout",
      "Payment plans option",
      "Stripe integration",
      "PayPal support",
      "Instant settlements"
    ],
    userStory: "Students from 35 countries buy in their local currency. Vikram receives funds in EUR, ready to reinvest in growing his education business!"
  },
  {
    id: 15,
    title: "Creator Balance",
    icon: Heart,
    color: "from-violet-500 to-violet-600",
    description: "Content creation and course building can be intense. Built-in tools help maintain energy and creativity.",
    benefits: [
      "Focus sessions",
      "Creative breaks",
      "Productivity tools",
      "Mindset content",
      "Burnout prevention"
    ],
    userStory: "After a big launch, Vikram uses the Pomodoro timer and meditation tools to decompress. He plans his next course feeling refreshed and energized!"
  }
];

const DigitalMarketerGuide = () => {
  return <WorkflowGuideTemplate persona={persona} steps={steps} />;
};

export default DigitalMarketerGuide;
