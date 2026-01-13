import { useState } from "react";
import { 
  BookOpen, 
  LogIn, 
  Sparkles, 
  Package, 
  ShoppingCart, 
  FileText, 
  Mail, 
  MessageCircle,
  Bot, 
  BarChart3, 
  Users, 
  Wallet, 
  Video, 
  Film, 
  UserPlus, 
  CreditCard, 
  Heart,
  Download,
  ChevronRight,
  Globe,
  Zap,
  TrendingUp,
  Shield,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const WorkflowGuide = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const workflowSteps = [
    {
      id: 1,
      title: "Easy Login & Registration",
      icon: LogIn,
      color: "from-blue-500 to-blue-600",
      description: "Sarah, a bestselling fiction author, discovers GrowGlobal and decides to sell her books directly to readers. She visits the platform and is greeted with a clean, professional landing page.",
      benefits: [
        "One-click Google Sign-in for instant access",
        "Secure email/password registration",
        "Rotating feature banners showcasing platform capabilities",
        "Multi-language support (English, Hindi, Finnish, Estonian)"
      ],
      userStory: "Within 30 seconds, Sarah creates her account using her Google account. No lengthy forms, no verification emails to wait for - she's ready to start building her book empire.",
      screenshot: "/placeholder.svg"
    },
    {
      id: 2,
      title: "AI-Powered Store Creation",
      icon: Sparkles,
      color: "from-purple-500 to-purple-600",
      description: "Sarah enters the AI Rollup Wizard - a revolutionary 3-step process that creates her entire online bookstore using artificial intelligence.",
      benefits: [
        "Step 1: Enter store name, business type, and niche",
        "Step 2: AI generates product descriptions, images, and pricing",
        "Step 3: Preview and launch with one click",
        "Custom logo generation using AI",
        "AI-written store description and tagline"
      ],
      userStory: "Sarah types 'Sarah's Literary Haven' and selects 'Books & Publishing' as her niche. The AI instantly generates a beautiful logo, compelling store description, and suggests her first 3 books complete with AI-generated cover images and descriptions. Her store is live in under 5 minutes!",
      screenshot: "/placeholder.svg"
    },
    {
      id: 3,
      title: "Product Inventory Management",
      icon: Package,
      color: "from-green-500 to-green-600",
      description: "With her store created, Sarah now manages her book catalog. The Products dashboard gives her complete control over her inventory.",
      benefits: [
        "Add products with AI-generated descriptions",
        "Upload multiple book cover images",
        "Set pricing with compare-at prices for sales",
        "Track SKU and inventory quantities",
        "Low-stock alerts to prevent overselling",
        "Procurement price tracking for profit margins"
      ],
      userStory: "Sarah adds her new thriller novel. She uploads the cover image, and the AI writes a gripping description. She sets the price at ₹499 with a compare-at price of ₹699, showing readers they're getting a great deal. The system tracks her 50 copies in stock and will alert her when it drops below 10.",
      screenshot: "/placeholder.svg"
    },
    {
      id: 4,
      title: "Orders & Shipping Management",
      icon: ShoppingCart,
      color: "from-orange-500 to-orange-600",
      description: "When orders start rolling in, Sarah uses the Orders dashboard to manage fulfillment, track shipping, and communicate with customers.",
      benefits: [
        "Real-time order notifications",
        "Status updates: Pending → Confirmed → Shipped → Delivered",
        "Add tracking numbers from delivery partners",
        "Direct WhatsApp messaging to customers",
        "Shipping workflow guide for new sellers",
        "Bulk order management"
      ],
      userStory: "Sarah receives her first order! She opens the Orders page, sees the customer details, confirms the order, and enters the Delhivery tracking number. The customer automatically receives an update. She can also message them directly on WhatsApp to thank them for their purchase.",
      screenshot: "/placeholder.svg"
    },
    {
      id: 5,
      title: "Invoice Generation & GST",
      icon: FileText,
      color: "from-teal-500 to-teal-600",
      description: "Every order automatically generates a professional invoice. For GST-registered sellers like Sarah, the system handles all tax calculations.",
      benefits: [
        "Automatic invoice generation on order completion",
        "GST number integration and HSN codes",
        "Customizable invoice prefix (e.g., SLH-2026-001)",
        "Professional PDF invoices with store branding",
        "One-click download and print",
        "Invoice history and search"
      ],
      userStory: "Sarah's invoice automatically includes her GST number, shows the 18% GST breakdown, and uses her custom prefix 'SLH'. When a customer requests an invoice, she downloads the professional PDF that includes her store logo and all tax details.",
      screenshot: "/placeholder.svg"
    },
    {
      id: 6,
      title: "Email & WhatsApp Notifications",
      icon: Mail,
      color: "from-pink-500 to-pink-600",
      description: "Keep customers informed at every step with automated notifications via email and WhatsApp.",
      benefits: [
        "Order confirmation emails with order details",
        "Shipping notification with tracking link",
        "Delivery confirmation messages",
        "Custom SMTP configuration for branded emails",
        "Resend API integration for reliable delivery",
        "WhatsApp Business API for instant messaging"
      ],
      userStory: "When Sarah ships a book, the customer receives both an email and WhatsApp message with the tracking number and delivery partner details. No manual messaging needed - it's all automated!",
      screenshot: "/placeholder.svg"
    },
    {
      id: 7,
      title: "AI Business Helper",
      icon: Bot,
      color: "from-indigo-500 to-indigo-600",
      description: "Sarah's personal AI business advisor, available 24/7 to answer questions about her store, analyze sales trends, and provide actionable insights.",
      benefits: [
        "Ask questions in natural language",
        "Sales trend analysis and predictions",
        "Inventory optimization suggestions",
        "Marketing strategy recommendations",
        "Financial insights and profit analysis",
        "Powered by AI credits (10 free to start)"
      ],
      userStory: "Sarah asks: 'Which of my books is performing best this month?' The AI instantly analyzes her data and responds: 'Your thriller Mystery at Midnight has 40% more sales than your romance novels. Consider promoting similar titles or creating a sequel.'",
      screenshot: "/placeholder.svg"
    },
    {
      id: 8,
      title: "Sales Ledger & Analytics",
      icon: BarChart3,
      color: "from-cyan-500 to-cyan-600",
      description: "Comprehensive financial tracking and business analytics help Sarah understand her business performance at a glance.",
      benefits: [
        "Revenue tracking with visual charts",
        "Order trends over time",
        "Customer acquisition metrics",
        "Product performance rankings",
        "Settlement tracking with platform fees",
        "Export data for accounting"
      ],
      userStory: "Sarah opens her Analytics dashboard and sees she made ₹45,000 this month - a 25% increase from last month! The chart shows her thriller genre outselling romance 3:1, helping her decide what to write next.",
      screenshot: "/placeholder.svg"
    },
    {
      id: 9,
      title: "AI Lead Generation",
      icon: Users,
      color: "from-amber-500 to-amber-600",
      description: "Find potential customers, book clubs, and retailers who might want to buy Sarah's books in bulk using AI-powered lead discovery.",
      benefits: [
        "Define Ideal Customer Profile (ICP)",
        "AI searches LinkedIn, websites, and databases",
        "Preview leads before saving",
        "Direct email outreach via Resend",
        "LinkedIn and website links for research",
        "CRM-style lead management"
      ],
      userStory: "Sarah wants to sell to book clubs. She enters 'Book clubs in Mumbai interested in fiction' and the AI finds 15 potential leads with contact emails and LinkedIn profiles. She saves the best 5 and sends personalized outreach emails directly from GrowGlobal.",
      screenshot: "/placeholder.svg"
    },
    {
      id: 10,
      title: "GLL Wallet & Rewards",
      icon: Wallet,
      color: "from-yellow-500 to-yellow-600",
      description: "Earn GLL (GrowGlobal Loyalty) tokens for every action - from onboarding to making sales. These points unlock platform benefits.",
      benefits: [
        "Earn 100 GLL for completing onboarding",
        "50 GLL for launching your store",
        "5-10 GLL for adding each product",
        "25 GLL for your first sale, 10 GLL for subsequent",
        "Track earnings and transaction history",
        "Future blockchain integration planned"
      ],
      userStory: "Sarah checks her Wallet and sees she's earned 385 GLL points! She got 100 for onboarding, 50 for launching, 60 for adding 8 books, and 175 from her 16 sales. These points will unlock premium features in the future.",
      screenshot: "/placeholder.svg"
    },
    {
      id: 11,
      title: "Live Selling",
      icon: Video,
      color: "from-red-500 to-red-600",
      description: "Go live and sell books directly to viewers in real-time! Perfect for book launches, author readings, and Q&A sessions.",
      benefits: [
        "One-click live streaming from dashboard",
        "Real-time chat with viewers",
        "Showcase products during stream",
        "Switch between front and back camera",
        "Shareable link for social media promotion",
        "Viewer count tracking"
      ],
      userStory: "Sarah goes live for her book launch! She reads the first chapter of her new thriller while viewers chat and ask questions. She shares the link on Instagram, and 47 viewers tune in. During the stream, 12 of them purchase the book directly!",
      screenshot: "/placeholder.svg"
    },
    {
      id: 12,
      title: "Store Reels",
      icon: Film,
      color: "from-rose-500 to-rose-600",
      description: "Upload short videos showcasing books, behind-the-scenes writing moments, and book reviews in an Instagram-style vertical format.",
      benefits: [
        "Upload videos up to 60 seconds",
        "AI moderation for quality control",
        "Tag products in videos",
        "View counts and engagement metrics",
        "Discover feed for all platform reels",
        "Auto-play with scroll-snap navigation"
      ],
      userStory: "Sarah uploads a 30-second video showing her writing desk and teasing her upcoming book. It gets 500 views and 45 likes! She tags her current bestseller, and viewers can buy directly from the reel.",
      screenshot: "/placeholder.svg"
    },
    {
      id: 13,
      title: "Affiliate Program",
      icon: UserPlus,
      color: "from-emerald-500 to-emerald-600",
      description: "Let others promote Sarah's books and earn commissions. Book bloggers, reviewers, and fans can join her affiliate program.",
      benefits: [
        "10% default commission rate",
        "Unique affiliate links for each product",
        "Real-time click and conversion tracking",
        "Automatic commission calculation",
        "Payout threshold management",
        "Affiliate dashboard for partners"
      ],
      userStory: "A popular book blogger joins Sarah's affiliate program. They share a unique link to 'Mystery at Midnight' with their 50,000 followers. When readers buy through the link, the blogger earns 10% commission, and Sarah gains new customers she'd never have reached!",
      screenshot: "/placeholder.svg"
    },
    {
      id: 14,
      title: "Payment Settlements",
      icon: CreditCard,
      color: "from-slate-500 to-slate-600",
      description: "Receive payments directly to your bank account. Choose between GrowGlobal's managed payments or connect your own Stripe account.",
      benefits: [
        "Platform payments with 8% commission",
        "Direct Stripe integration (0% platform fee)",
        "Transparent settlement breakdown",
        "Bank account withdrawal requests",
        "Settlement history and tracking",
        "Multiple payment method support (UPI, Cards, COD)"
      ],
      userStory: "Sarah made ₹50,000 in sales this month. With platform payments, she sees the 8% (₹4,000) commission and her net earnings of ₹46,000. She submits a withdrawal request to her HDFC account and receives the funds within 3 business days.",
      screenshot: "/placeholder.svg"
    },
    {
      id: 15,
      title: "Mental Well-Being Hub",
      icon: Heart,
      color: "from-violet-500 to-violet-600",
      description: "Running a business can be stressful. GrowGlobal cares about Sarah's well-being with built-in relaxation and focus tools.",
      benefits: [
        "Guided breathing exercises",
        "Motivational flashcards with swipe gestures",
        "Curated meditation and yoga content",
        "Spotify integration with focus playlists",
        "Pomodoro timer for productivity",
        "Embrace abundance mindset resources"
      ],
      userStory: "After a long day of writing and managing orders, Sarah visits the Well-Being hub. She does a 5-minute breathing exercise, reads some motivational flashcards, and sets a 25-minute Pomodoro timer with lo-fi music to write her next chapter. She feels refreshed and focused!",
      screenshot: "/placeholder.svg"
    }
  ];

  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
              <Globe className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">GrowGlobal</h1>
              <p className="text-xs text-muted-foreground">Platform Workflow Guide</p>
            </div>
          </div>
          <Button onClick={handleDownloadPDF} className="gap-2 print:hidden">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12 print:py-6">
        <div className="text-center max-w-4xl mx-auto">
          <Badge className="mb-4" variant="secondary">
            <BookOpen className="h-3 w-3 mr-1" />
            Use Case: Book Writer
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
            The Complete GrowGlobal Journey
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Follow Sarah, a bestselling author, as she transforms her writing passion into a thriving online book business using GrowGlobal's powerful platform.
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="p-4 text-center">
                <Zap className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">5 min</p>
                <p className="text-sm text-muted-foreground">Store Setup</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-500" />
                <p className="text-2xl font-bold">15+</p>
                <p className="text-sm text-muted-foreground">Features</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
              <CardContent className="p-4 text-center">
                <Shield className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                <p className="text-2xl font-bold">100%</p>
                <p className="text-sm text-muted-foreground">Secure</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
              <CardContent className="p-4 text-center">
                <Clock className="h-8 w-8 mx-auto mb-2 text-purple-500" />
                <p className="text-2xl font-bold">24/7</p>
                <p className="text-sm text-muted-foreground">AI Support</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Separator className="my-4" />

      {/* Workflow Steps */}
      <section className="container mx-auto px-4 py-8">
        <div className="space-y-12">
          {workflowSteps.map((step, index) => (
            <Card 
              key={step.id} 
              className="overflow-hidden print:break-inside-avoid print:mb-8"
              id={`step-${step.id}`}
            >
              <div className="grid md:grid-cols-2 gap-0">
                {/* Content Side */}
                <div className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg`}>
                      <step.icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <Badge variant="outline" className="mb-1">Step {step.id}</Badge>
                      <h2 className="text-2xl font-bold">{step.title}</h2>
                    </div>
                  </div>
                  
                  <p className="text-muted-foreground mb-6">{step.description}</p>
                  
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        Key Features
                      </h3>
                      <ul className="space-y-2">
                        {step.benefits.map((benefit, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <ChevronRight className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-primary">
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-primary" />
                        Sarah's Experience
                      </h3>
                      <p className="text-sm text-muted-foreground italic">"{step.userStory}"</p>
                    </div>
                  </div>
                </div>
                
                {/* Screenshot Placeholder Side */}
                <div className={`bg-gradient-to-br ${step.color} p-6 md:p-8 flex items-center justify-center min-h-[300px]`}>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-center text-white w-full max-w-sm">
                    <step.icon className="h-16 w-16 mx-auto mb-4 opacity-80" />
                    <p className="text-lg font-medium mb-2">{step.title}</p>
                    <p className="text-sm opacity-75">Screenshot Placeholder</p>
                    <div className="mt-4 h-32 bg-white/10 rounded-lg flex items-center justify-center">
                      <span className="text-xs opacity-50">App Interface Preview</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Summary Section */}
      <section className="container mx-auto px-4 py-12 print:py-6">
        <Card className="bg-gradient-to-br from-primary/10 via-background to-primary/5 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl">Sarah's Success Story</CardTitle>
          </CardHeader>
          <CardContent className="max-w-3xl mx-auto text-center">
            <p className="text-lg text-muted-foreground mb-8">
              In just one month with GrowGlobal, Sarah transformed from a writer struggling to sell books into a successful online entrepreneur.
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="p-4">
                <p className="text-3xl font-bold text-primary">₹45,000</p>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
              </div>
              <div className="p-4">
                <p className="text-3xl font-bold text-primary">127</p>
                <p className="text-sm text-muted-foreground">Books Sold</p>
              </div>
              <div className="p-4">
                <p className="text-3xl font-bold text-primary">385</p>
                <p className="text-sm text-muted-foreground">GLL Points</p>
              </div>
              <div className="p-4">
                <p className="text-3xl font-bold text-primary">8</p>
                <p className="text-sm text-muted-foreground">Affiliates</p>
              </div>
            </div>
            
            <blockquote className="text-xl italic text-muted-foreground border-l-4 border-primary pl-6 text-left">
              "GrowGlobal gave me everything I needed to focus on what I love - writing. The AI handles my store, the platform handles payments, and I handle my readers. It's the perfect partnership."
              <footer className="text-sm mt-2 not-italic">— Sarah, Bestselling Author</footer>
            </blockquote>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 text-center text-muted-foreground print:hidden">
        <p className="text-sm">
          © 2026 GrowGlobal. Empowering creators to grow their business globally.
        </p>
        <p className="text-xs mt-2">
          This workflow guide was created to demonstrate the platform's capabilities for book writers and authors.
        </p>
      </footer>

      {/* Print Styles */}
      <style>{`
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:break-inside-avoid {
            break-inside: avoid;
          }
          .print\\:py-6 {
            padding-top: 1.5rem;
            padding-bottom: 1.5rem;
          }
          .print\\:mb-8 {
            margin-bottom: 2rem;
          }
        }
      `}</style>
    </div>
  );
};

export default WorkflowGuide;
