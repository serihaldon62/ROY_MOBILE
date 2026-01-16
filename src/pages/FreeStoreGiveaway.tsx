import { useState, memo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Share2, 
  Store, 
  Sparkles, 
  CheckCircle2, 
  Facebook, 
  Instagram, 
  Twitter,
  ArrowRight,
  Rocket,
  Globe,
  ShoppingCart,
  BarChart3,
  MessageSquare,
  Video,
  Zap,
  Gift,
  Users,
  TrendingUp,
  Heart,
  Clock,
  Target
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Helmet } from "react-helmet-async";
import { LanguageSelectorSimple } from "@/components/LanguageSelectorSimple";

const SHARE_TEXT = `Hey, Do You Run A Store In Europe? 🇪🇺

Wish to get your ecommerce store created for FREE? 🛍️✨

GrowGlobal is giving away FREE AI-powered stores!

👉 Visit: growglobal.cloud/free-store

#GrowGlobal #FreeStore #Ecommerce #SmallBusiness #ShopLocal #AIStore #DigitalTransformation #EuropeanBusiness`;

// Calculate end date (1 month from now, but fixed for consistency)
const GIVEAWAY_END_DATE = new Date();
GIVEAWAY_END_DATE.setMonth(GIVEAWAY_END_DATE.getMonth() + 1);

const HASHTAGS = "#GrowGlobal #FreeStore #Ecommerce #SmallBusiness #ShopLocal #AIStore #DigitalTransformation #EuropeanBusiness";

const FreeStoreGiveaway = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    businessName: "",
    shareLink: "",
    platform: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleShare = (platform: string) => {
    setFormData(prev => ({ ...prev, platform }));
    
    const shareUrl = 'https://growglobal.cloud/free-store';
    
    if (platform === "instagram") {
      navigator.clipboard.writeText(SHARE_TEXT);
      toast.success(t('giveawayTextCopied'));
      return;
    }
    
    if (platform === "facebook") {
      // Use simpler Facebook share URL - opens in new tab for better compatibility
      const fbUrl = `https://www.facebook.com/sharer.php?u=${encodeURIComponent(shareUrl)}`;
      window.open(fbUrl, '_blank', 'noopener,noreferrer');
      toast.success(t('facebookOpened'));
      return;
    }
    
    if (platform === "twitter") {
      const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}`;
      window.open(twitterUrl, '_blank', 'noopener,noreferrer');
      toast.success(t('twitterOpened'));
      return;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.shareLink || !formData.businessName) {
      toast.error(t('giveawayFillRequired'));
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.from('giveaway_entries').insert({
        full_name: formData.name,
        email: formData.email,
        phone: formData.phone || null,
        business_name: formData.businessName,
        social_post_link: formData.shareLink,
        status: 'pending'
      });

      if (error) throw error;

      toast.success(t('giveawaySubmitSuccess'));
      setIsSubmitted(true);
    } catch (error) {
      console.error('Submission error:', error);
      toast.error(t('giveawaySubmitError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    {
      icon: Share2,
      titleKey: 'stepShareTitle',
      descKey: 'stepShareDesc'
    },
    {
      icon: CheckCircle2,
      titleKey: 'stepSubmitTitle',
      descKey: 'stepSubmitDesc'
    },
    {
      icon: Gift,
      titleKey: 'stepGetStoreTitle',
      descKey: 'stepGetStoreDesc'
    }
  ];

  const features = [
    { icon: Sparkles, labelKey: 'giveawayFeatureAI' },
    { icon: ShoppingCart, labelKey: 'giveawayFeatureCheckout' },
    { icon: Globe, labelKey: 'giveawayFeatureDomain' },
    { icon: BarChart3, labelKey: 'giveawayFeatureAnalytics' },
    { icon: MessageSquare, labelKey: 'giveawayFeatureWhatsApp' },
    { icon: Video, labelKey: 'giveawayFeatureLive' }
  ];

  const useCases = [
    { labelKey: 'useCaseFreelancers', path: '/how-to-use-as-freelancer' },
    { labelKey: 'useCaseStoreOwners', path: '/how-to-use-as-store-owner' },
    { labelKey: 'useCaseEcommerce', path: '/how-to-use-as-ecommerce' },
    { labelKey: 'useCaseArtists', path: '/how-to-use-as-artist' },
    { labelKey: 'useCaseInstagram', path: '/how-to-use-as-instagram-seller' },
    { labelKey: 'useCaseMarketers', path: '/how-to-use-as-digital-marketer' }
  ];

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h1 className="text-3xl font-bold mb-4">{t('entrySubmitted')}</h1>
          <p className="text-muted-foreground mb-6">
            {t('thankYouParticipating')}
          </p>
          <Button onClick={() => navigate("/")} size="lg">
            {t('exploreGrowGlobal')}
          </Button>
        </motion.div>
      </div>
    );
  }

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = GIVEAWAY_END_DATE.getTime() - new Date().getTime();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      {/* Open Graph Meta Tags */}
      <Helmet>
        <title>Free AI-Powered Store Giveaway | GrowGlobal</title>
        <meta name="description" content="Get your FREE AI-powered ecommerce store! Share on social media, tag us, and win a fully-built online store with AI capabilities." />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://growglobal.cloud/free-store" />
        <meta property="og:title" content="🎁 FREE AI-Powered Store Giveaway | GrowGlobal" />
        <meta property="og:description" content="Win a FREE ecommerce store with AI product descriptions, checkout system, analytics & more! Share, tag & win. Limited time offer for European businesses." />
        <meta property="og:image" content="https://growglobal.cloud/og-free-store.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://growglobal.cloud/free-store" />
        <meta name="twitter:title" content="🎁 FREE AI-Powered Store Giveaway | GrowGlobal" />
        <meta name="twitter:description" content="Win a FREE ecommerce store with AI product descriptions, checkout system, analytics & more!" />
        <meta name="twitter:image" content="https://growglobal.cloud/og-free-store.png" />
      </Helmet>

      {/* Language Toggle Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Store className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">GrowGlobal</span>
          </Link>
          <LanguageSelectorSimple />
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-12 md:py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <Badge className="mb-4 bg-green-500/20 text-green-600 border-green-500/30 text-sm px-4 py-1">
              🎁 {t('limitedTimeGiveaway')}
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
              {t('getFreeStore')}
              <br />
              {t('aiPoweredStore')}
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-6">
              {t('giveawaySubheadline')}
            </p>

            {/* Countdown Timer */}
            <div className="inline-flex items-center gap-2 bg-card border-2 border-primary/20 rounded-2xl p-4 mb-8">
              <Clock className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium mr-2">{t('giveawayEndsIn')}:</span>
              <div className="flex gap-2">
                <div className="bg-primary/10 rounded-lg px-3 py-2 text-center min-w-[60px]">
                  <div className="text-2xl font-bold text-primary">{timeLeft.days}</div>
                  <div className="text-xs text-muted-foreground">{t('days')}</div>
                </div>
                <div className="bg-primary/10 rounded-lg px-3 py-2 text-center min-w-[60px]">
                  <div className="text-2xl font-bold text-primary">{timeLeft.hours}</div>
                  <div className="text-xs text-muted-foreground">{t('hours')}</div>
                </div>
                <div className="bg-primary/10 rounded-lg px-3 py-2 text-center min-w-[60px]">
                  <div className="text-2xl font-bold text-primary">{timeLeft.minutes}</div>
                  <div className="text-xs text-muted-foreground">{t('minutes')}</div>
                </div>
                <div className="bg-primary/10 rounded-lg px-3 py-2 text-center min-w-[60px]">
                  <div className="text-2xl font-bold text-primary">{timeLeft.seconds}</div>
                  <div className="text-xs text-muted-foreground">{t('seconds')}</div>
                </div>
              </div>
            </div>

            {/* QR Code Section */}
            <div className="inline-flex items-center gap-4 bg-card border rounded-2xl p-4 mb-8">
              <div className="bg-white p-3 rounded-xl">
                <QRCodeSVG 
                  value="https://growglobal.cloud/free-store" 
                  size={80}
                  fgColor="hsl(var(--primary))"
                  level="H"
                />
              </div>
              <div className="text-left">
                <p className="font-semibold">{t('scanToShare')}</p>
                <p className="text-sm text-muted-foreground">growglobal.cloud/free-store</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3 Steps Section */}
      <section className="py-12 bg-card/50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">
            {t('threeStepsTitle')}
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="relative h-full border-2 hover:border-primary/50 transition-colors">
                  <CardContent className="pt-8 pb-6 text-center">
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <step.icon className="w-12 h-12 mx-auto mb-4 text-primary" />
                    <h3 className="font-semibold text-lg mb-2">{t(step.titleKey as any)}</h3>
                    <p className="text-sm text-muted-foreground">{t(step.descKey as any)}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Share & Submit Section */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Share Message */}
            <div>
              <h2 className="text-2xl font-bold mb-4">📣 {t('shareThisMessage')}</h2>
              
              <Card className="mb-6">
                <CardContent className="p-4">
                  <p className="text-sm whitespace-pre-wrap bg-muted/50 p-4 rounded-lg mb-4">
                    {SHARE_TEXT}
                  </p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(SHARE_TEXT);
                      toast.success(t('copiedToClipboard'));
                    }}
                  >
                    {t('copyText')}
                  </Button>
                </CardContent>
              </Card>

              {/* Social Share Buttons */}
              <div className="flex flex-wrap gap-3 mb-6">
                <Button 
                  onClick={() => handleShare("facebook")}
                  className="bg-[#1877F2] hover:bg-[#1877F2]/90 flex-1"
                >
                  <Facebook className="w-5 h-5 mr-2" />
                  Share on Facebook
                </Button>
                <Button 
                  onClick={() => handleShare("instagram")}
                  className="bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] hover:opacity-90 flex-1"
                >
                  <Instagram className="w-5 h-5 mr-2" />
                  Copy for Instagram
                </Button>
                <Button 
                  onClick={() => handleShare("twitter")}
                  className="bg-[#1DA1F2] hover:bg-[#1DA1F2]/90 flex-1"
                >
                  <Twitter className="w-5 h-5 mr-2" />
                  Post on X/Twitter
                </Button>
              </div>

              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm font-medium mb-2">Don't forget to:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>✅ Tag @GrowGlobal in your post</li>
                  <li>✅ Use hashtags: {HASHTAGS}</li>
                  <li>✅ Make your post public</li>
                </ul>
              </div>
            </div>

            {/* Submission Form */}
            <div>
              <h2 className="text-2xl font-bold mb-4">📝 Submit Your Entry</h2>
              
              <Card>
                <CardContent className="p-6">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Your Name *</label>
                      <Input
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">Email Address *</label>
                      <Input
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">Phone Number</label>
                      <Input
                        type="tel"
                        placeholder="+44 123 456 7890"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">Business Name</label>
                      <Input
                        placeholder="My Awesome Store"
                        value={formData.businessName}
                        onChange={(e) => setFormData(prev => ({ ...prev, businessName: e.target.value }))}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Your Social Post Link *
                      </label>
                      <Input
                        placeholder="https://facebook.com/your-post-link"
                        value={formData.shareLink}
                        onChange={(e) => setFormData(prev => ({ ...prev, shareLink: e.target.value }))}
                        required
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Paste the link to your Facebook, Instagram, or Twitter post
                      </p>
                    </div>

                    <Button 
                      type="submit" 
                      size="lg" 
                      className="w-full"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        "Submitting..."
                      ) : (
                        <>
                          Submit Entry
                          <ArrowRight className="w-5 h-5 ml-2" />
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Mini Demo Section */}
      <section className="py-12 bg-card/50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">
            What You'll Get
          </h2>
          <p className="text-center text-muted-foreground mb-10 max-w-xl mx-auto">
            A complete AI-powered ecommerce store with everything you need to sell online
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-4xl mx-auto mb-10">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-background border hover:border-primary/50 transition-colors"
              >
                <feature.icon className="w-8 h-8 text-primary" />
                <span className="text-xs text-center font-medium">{t(feature.labelKey as any)}</span>
              </motion.div>
            ))}
          </div>

          {/* Demo Preview */}
          <div className="max-w-4xl mx-auto">
            <Card className="overflow-hidden border-2">
              <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-4 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <div className="flex-1 text-center text-sm text-muted-foreground">
                  yourstore.growglobal.cloud
                </div>
              </div>
              <CardContent className="p-6">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                    <Store className="w-12 h-12 text-muted-foreground" />
                  </div>
                  <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                    <ShoppingCart className="w-12 h-12 text-muted-foreground" />
                  </div>
                  <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-12 h-12 text-muted-foreground" />
                  </div>
                </div>
                <div className="mt-4 flex justify-center">
                  <Button variant="outline" onClick={() => navigate("/demo-store")}>
                    View Live Demo Store
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex flex-wrap justify-center gap-8 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              <span>500+ Stores Created</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              <span>20+ Countries</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              <span>AI-Powered</span>
            </div>
          </div>
        </div>
      </section>

      {/* Investor Journey Section */}
      <section className="py-12 bg-gradient-to-r from-primary/10 via-purple-500/10 to-pink-500/10">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-600 border border-amber-500/30 rounded-full px-4 py-1.5 mb-6">
              <Target className="w-4 h-4" />
              <span className="text-sm font-medium">{t('investorBadge')}</span>
            </div>
            
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              {t('investorHeadline')}
            </h2>
            
            <p className="text-lg text-muted-foreground mb-6">
              {t('investorDescription')}
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/our-journey">
                <Button variant="outline" size="lg" className="gap-2">
                  <Rocket className="w-5 h-5" />
                  {t('knowMoreAboutUs')}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/auth">
                <Button size="lg" className="gap-2 bg-gradient-to-r from-primary to-purple-600 hover:opacity-90">
                  <Sparkles className="w-5 h-5" />
                  {t('joinTheJourney')}
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer with Use Cases */}
      <footer className="bg-card border-t py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Rocket className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold">GrowGlobal</span>
            </div>
            
            <p className="text-center text-muted-foreground mb-8">
              {t('giveawayFooterDesc')}
            </p>

            <div className="mb-8">
              <p className="text-sm text-center text-muted-foreground mb-4">
                {t('giveawayUseCases')}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {useCases.map((useCase, index) => (
                  <Link key={index} to={useCase.path}>
                    <Badge variant="outline" className="hover:bg-primary/10 cursor-pointer">
                      {t(useCase.labelKey as any)}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-primary transition-colors">{t('footerHome')}</Link>
              <Link to="/auth" className="hover:text-primary transition-colors">{t('signIn')}</Link>
              <Link to="/marketplace" className="hover:text-primary transition-colors">{t('footerMarketplace')}</Link>
              <Link to="/#pricing" className="hover:text-primary transition-colors">{t('pricing')}</Link>
            </div>

            {/* Made with love footer */}
            <div className="mt-10 pt-6 border-t border-border/50 text-center">
              <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                {t('madeWithLove')} <Heart className="w-4 h-4 text-red-500 fill-red-500" /> {t('fromGGS')}
              </p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                {t('ggsDescription')}
              </p>
            </div>

            <p className="text-center text-xs text-muted-foreground mt-6">
              © {new Date().getFullYear()} GrowGlobal. {t('footerAllRightsReserved')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default memo(FreeStoreGiveaway);
