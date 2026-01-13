import WorkflowGuideTemplate, { WorkflowStep, PersonaConfig } from "@/components/workflow/WorkflowGuideTemplate";
import { 
  Palette, 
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
  personaName: "Maya",
  personaTitle: "Independent Artist",
  personaIcon: Palette,
  tagline: "Your Art, Your Business, Your Rules",
  heroDescription: "Follow Maya, a talented visual artist and illustrator, as she transforms her passion into a sustainable business selling original art, prints, and commissions through GrowGlobal.",
  successStats: {
    stat1: { value: "€8,500", label: "Monthly Revenue" },
    stat2: { value: "156", label: "Artworks Sold" },
    stat3: { value: "620", label: "GLL Points" },
    stat4: { value: "28", label: "Countries" }
  },
  successQuote: "I used to undersell my art on marketplaces taking 40% fees. Now I keep most of what I earn, and my AI assistant handles the business side while I create!",
  footerNote: "This workflow guide was created to demonstrate the platform's capabilities for independent artists, illustrators, and creative professionals."
};

const steps: WorkflowStep[] = [
  {
    id: 1,
    title: "Artist-Friendly Signup",
    icon: LogIn,
    color: "from-blue-500 to-blue-600",
    description: "Maya, a digital illustrator tired of gallery commissions and marketplace fees, discovers GrowGlobal as a way to sell directly to collectors.",
    benefits: [
      "Portfolio-style profile",
      "Artist bio integration",
      "Social media linking",
      "Gallery-quality themes",
      "Mobile-friendly for studio use"
    ],
    userStory: "Between painting sessions, Maya signs up on her tablet. She connects her Instagram and immediately has a professional artist profile ready!"
  },
  {
    id: 2,
    title: "Gallery Store Creation",
    icon: Sparkles,
    color: "from-purple-500 to-purple-600",
    description: "AI creates a beautiful online gallery that showcases Maya's work with the sophistication it deserves.",
    benefits: [
      "Gallery-style layouts",
      "Artist statement generation",
      "Collection organization",
      "Exhibition-quality presentation",
      "SEO for art collectors"
    ],
    userStory: "Maya enters 'Maya Chen Art' and describes her surrealist style. AI creates a minimal, gallery-like store with a compelling artist statement!"
  },
  {
    id: 3,
    title: "Artwork Management",
    icon: Package,
    color: "from-green-500 to-green-600",
    description: "List originals, prints, commissions, and digital downloads with proper art world conventions.",
    benefits: [
      "Original vs print editions",
      "Limited edition tracking",
      "Certificate of authenticity",
      "Size and medium specs",
      "Commission slots"
    ],
    userStory: "Maya lists an original painting at €2,000, limited prints of 50 at €80 each, and open commissions starting at €300. Each gets proper documentation!"
  },
  {
    id: 4,
    title: "Collector Orders",
    icon: ShoppingCart,
    color: "from-orange-500 to-orange-600",
    description: "Handle art sales professionally with proper packaging guidance and insurance options.",
    benefits: [
      "Art-specific shipping guides",
      "Insurance recommendations",
      "Custom framing options",
      "Collector communications",
      "Delivery tracking"
    ],
    userStory: "A collector in Tokyo buys Maya's original. The system guides proper packaging, suggests insurance, and provides tracking - the artwork arrives safely!"
  },
  {
    id: 5,
    title: "Provenance & Certificates",
    icon: FileText,
    color: "from-teal-500 to-teal-600",
    description: "Generate professional certificates of authenticity and maintain provenance records.",
    benefits: [
      "Certificate of authenticity",
      "Edition numbering",
      "Provenance tracking",
      "Artist signature options",
      "Collector records"
    ],
    userStory: "Every artwork sale includes a beautiful Certificate of Authenticity with edition number, medium, and Maya's digital signature. Collectors love the professionalism!"
  },
  {
    id: 6,
    title: "Collector Relations",
    icon: Mail,
    color: "from-pink-500 to-pink-600",
    description: "Build relationships with collectors through automated and personal communications.",
    benefits: [
      "New work announcements",
      "Exhibition invitations",
      "Collector newsletters",
      "Personal thank you notes",
      "Commission updates"
    ],
    userStory: "Maya's collectors receive exclusive first-look emails when she releases new work. VIP collectors get personal video messages thanking them!"
  },
  {
    id: 7,
    title: "Creative AI Assistant",
    icon: Bot,
    color: "from-indigo-500 to-indigo-600",
    description: "AI helps with the business side - pricing, marketing, and gallery submissions - so Maya can focus on creating.",
    benefits: [
      "Art pricing guidance",
      "Marketing suggestions",
      "Gallery submission tips",
      "Grant writing help",
      "Business planning"
    ],
    userStory: "Maya asks: 'How should I price my new series?' AI analyzes market data and suggests tiered pricing based on size and complexity!"
  },
  {
    id: 8,
    title: "Sales Analytics",
    icon: BarChart3,
    color: "from-cyan-500 to-cyan-600",
    description: "Understand which works resonate with collectors, optimal pricing, and market trends.",
    benefits: [
      "Bestseller analysis",
      "Price point optimization",
      "Collector demographics",
      "Series performance",
      "Seasonal trends"
    ],
    userStory: "Analytics show Maya's ocean-themed work sells 4x faster than cityscapes. She plans her next series around what collectors actually want!"
  },
  {
    id: 9,
    title: "Gallery Connections",
    icon: Users,
    color: "from-amber-500 to-amber-600",
    description: "Find galleries, interior designers, and corporate art buyers interested in your work.",
    benefits: [
      "Gallery discovery",
      "Interior designer leads",
      "Corporate art programs",
      "Exhibition opportunities",
      "Art consultant outreach"
    ],
    userStory: "AI finds 15 interior design studios in London looking for abstract art. Maya reaches out and lands a corporate commission for €5,000!"
  },
  {
    id: 10,
    title: "Artist Rewards",
    icon: Wallet,
    color: "from-yellow-500 to-yellow-600",
    description: "Earn GLL points for growing your art business and unlock platform benefits.",
    benefits: [
      "Sales rewards",
      "Collection bonuses",
      "Exhibition features",
      "Priority support",
      "Marketing credits"
    ],
    userStory: "Maya's successful exhibition launch earns her 200 bonus GLL points! She uses them for featured placement in the platform's art discovery section."
  },
  {
    id: 11,
    title: "Live Studio Sessions",
    icon: Video,
    color: "from-red-500 to-red-600",
    description: "Stream your creative process, host virtual exhibition openings, and connect with collectors live.",
    benefits: [
      "Live painting sessions",
      "Virtual exhibition tours",
      "Q&A with collectors",
      "Commission consultations",
      "Studio tours"
    ],
    userStory: "Maya goes live painting her new piece. 120 art lovers watch the process. She sells 3 commissions during the stream from engaged viewers!"
  },
  {
    id: 12,
    title: "Art Process Reels",
    icon: Film,
    color: "from-rose-500 to-rose-600",
    description: "Share time-lapses, technique videos, and behind-the-scenes content that art lovers crave.",
    benefits: [
      "Painting time-lapses",
      "Technique tutorials",
      "Before/after reveals",
      "Materials & inspiration",
      "Studio vlogs"
    ],
    userStory: "Maya's 30-second time-lapse of creating a sunset painting gets 80,000 views. It drives 25 print sales and 3 commission inquiries!"
  },
  {
    id: 13,
    title: "Art Ambassador Program",
    icon: UserPlus,
    color: "from-emerald-500 to-emerald-600",
    description: "Let interior designers, art bloggers, and fans earn by recommending your work.",
    benefits: [
      "Designer partnerships",
      "Art blogger affiliates",
      "Fan ambassador program",
      "Commission tracking",
      "Referral rewards"
    ],
    userStory: "An interior design blogger features Maya's work and joins her affiliate program. Their recommendation brings 12 new collectors to Maya's gallery!"
  },
  {
    id: 14,
    title: "Secure Art Payments",
    icon: CreditCard,
    color: "from-slate-500 to-slate-600",
    description: "Accept payments worldwide with options for deposits on commissions and payment plans for high-value works.",
    benefits: [
      "Commission deposits",
      "Payment plans for originals",
      "Multi-currency support",
      "Secure transactions",
      "Fast settlements"
    ],
    userStory: "A collector wants Maya's €3,000 original but needs time. She offers a 3-payment plan - the sale closes, and payments arrive automatically!"
  },
  {
    id: 15,
    title: "Artist Well-Being",
    icon: Heart,
    color: "from-violet-500 to-violet-600",
    description: "Creative work is emotionally demanding. Built-in tools support the artist journey.",
    benefits: [
      "Creative block exercises",
      "Inspiration prompts",
      "Mindfulness for artists",
      "Burnout prevention",
      "Artistic affirmations"
    ],
    userStory: "Facing creative block before a deadline, Maya uses the creative meditation and inspiration prompts. 20 minutes later, she's painting with renewed vision!"
  }
];

const IndependentArtistGuide = () => {
  return <WorkflowGuideTemplate persona={persona} steps={steps} />;
};

export default IndependentArtistGuide;
