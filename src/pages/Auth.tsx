import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Rocket, ArrowLeft, Mail, Lock, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";

// Banner images
import bannerAiLaunch from "@/assets/auth/banner-ai-launch.png";
import bannerFinance from "@/assets/auth/banner-finance.png";
import bannerLiveSelling from "@/assets/auth/banner-live-selling.png";
import bannerOrders from "@/assets/auth/banner-orders.png";
import bannerPayments from "@/assets/auth/banner-payments.png";
import bannerWhatsapp from "@/assets/auth/banner-whatsapp.png";
import bannerAnalytics from "@/assets/auth/banner-analytics.png";
import bannerRewards from "@/assets/auth/banner-rewards.png";
import bannerAffiliate from "@/assets/auth/banner-affiliate.png";
import bannerGlobal from "@/assets/auth/banner-global.png";

const Auth = () => {
  const [searchParams] = useSearchParams();
  const isSignUp = searchParams.get("mode") === "signup";
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { t, regionInfo } = useLanguage();
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  const bannerData = [
    { message: t('authBanner1'), image: bannerAiLaunch },
    { message: t('authBanner2'), image: bannerFinance },
    { message: t('authBanner3'), image: bannerLiveSelling },
    { message: t('authBanner4'), image: bannerOrders },
    { message: t('authBanner5'), image: bannerPayments },
    { message: t('authBanner6'), image: bannerWhatsapp },
    { message: t('authBanner7'), image: bannerAnalytics },
    { message: t('authBanner8'), image: bannerRewards },
    { message: t('authBanner9'), image: bannerAffiliate },
    { message: t('authBanner10'), image: bannerGlobal },
  ];

  // Rotate banners every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % bannerData.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [bannerData.length]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  // Check if user is already logged in
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session?.user) {
          // Check if user has a store with completed onboarding
          setTimeout(() => {
            checkOnboardingStatus(session.user.id);
          }, 0);
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        checkOnboardingStatus(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const checkOnboardingStatus = async (userId: string) => {
    // Check for checkout redirect first
    const checkoutRedirect = sessionStorage.getItem('checkoutRedirect');
    if (checkoutRedirect) {
      sessionStorage.removeItem('checkoutRedirect');
      navigate(checkoutRedirect);
      return;
    }

    const { data: store } = await supabase
      .from("stores")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();
    
    if (!store) {
      // No store - go to fast AI store creation
      navigate("/create-store");
    } else {
      // Has store - go to dashboard
      navigate("/dashboard");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            emailRedirectTo: `${window.location.origin}/create-store`,
            data: {
              full_name: formData.name,
            }
          }
        });
        
        if (error) throw error;
        
        toast({
          title: "Account created!",
          description: "Let's set up your store...",
        });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });
        
        if (error) throw error;
        
        toast({
          title: "Welcome back!",
          description: "Redirecting...",
        });
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      toast({
        title: "Authentication Error",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      // In embedded previews (especially on mobile), force OAuth to open at the top-level
      // so the redirect lands on the actual app origin and the session persists.
      const redirectTo = `${window.location.origin}/create-store`;

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;
      if (!data?.url) throw new Error("Failed to start Google sign-in");

      // Try to navigate the top frame (works when running inside an iframe)
      try {
        window.open(data.url, "_top");
      } catch {
        window.location.assign(data.url);
      }
    } catch (error: any) {
      console.error("Google sign-in error:", error);
      toast({
        title: "Google Sign-In Error",
        description: error.message || "Failed to sign in with Google. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side - Form */}
      <div className="flex-1 flex flex-col justify-center px-8 lg:px-16 xl:px-24">
        <div className="max-w-md w-full mx-auto">
          {/* Back link */}
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>

          {/* Logo */}
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center shadow-glow">
              <Rocket className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-2xl text-foreground">
              Grow<span className="text-gradient">Global</span>
            </span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">
              {isSignUp ? "Create your account" : "Welcome back"}
            </h1>
            <p className="text-muted-foreground">
              {isSignUp 
                ? "Start building your dream store in minutes" 
                : "Sign in to continue to your dashboard"}
            </p>
          </div>

          {/* Google Sign In */}
          <Button 
            variant="outline" 
            size="lg" 
            className="w-full mb-6"
            onClick={handleGoogleSignIn}
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </Button>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">or continue with email</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    className="pl-10"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required={isSignUp}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  className="pl-10"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                {!isSignUp && (
                  <Link 
                    to="/reset-password" 
                    className="text-sm text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="pl-10"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  minLength={6}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              variant="hero" 
              size="lg" 
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? "Please wait..." : (isSignUp ? "Create Account" : "Sign In")}
            </Button>
          </form>

          {/* Toggle mode */}
          <p className="text-center text-sm text-muted-foreground mt-6">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <Link 
              to={isSignUp ? "/auth" : "/auth?mode=signup"} 
              className="text-primary hover:underline font-medium"
            >
              {isSignUp ? "Sign in" : "Sign up"}
            </Link>
          </p>
        </div>
      </div>

      {/* Right side - Decorative with rotating banners */}
      <div className="hidden lg:flex flex-1 gradient-primary items-center justify-center p-16 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 -right-20 w-96 h-96 bg-primary-foreground/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-primary-foreground/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 text-center max-w-lg">
          {/* Rotating Image */}
          <div className="relative w-full h-48 mb-6 rounded-2xl overflow-hidden shadow-2xl">
            <AnimatePresence mode="wait">
              <motion.img
                key={`img-${currentBannerIndex}`}
                src={bannerData[currentBannerIndex].image}
                alt={bannerData[currentBannerIndex].message}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="absolute inset-0 w-full h-full object-cover"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </div>
          
          {/* Rotating Banner Text */}
          <div className="h-16 mb-4 relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBannerIndex}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -30, opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <h2 className="font-display text-2xl md:text-3xl font-bold text-primary-foreground">
                  {bannerData[currentBannerIndex].message}
                </h2>
              </motion.div>
            </AnimatePresence>
          </div>
          
          {/* Progress dots */}
          <div className="flex justify-center gap-2 mb-8">
            {bannerData.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentBannerIndex(index)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === currentBannerIndex 
                    ? 'bg-primary-foreground w-6' 
                    : 'bg-primary-foreground/40 hover:bg-primary-foreground/60'
                }`}
              />
            ))}
          </div>
          
          <h3 className="font-display text-xl font-semibold text-primary-foreground mb-4">
            {t('authBuildLaunchGrow')}
          </h3>
          <p className="text-primary-foreground/80 text-base">
            {t('authJoinEntrepreneurs')}
          </p>
          
          {/* Stats - Regional currency */}
          <div className="grid grid-cols-3 gap-6 mt-12">
            <div>
              <p className="font-display text-3xl font-bold text-primary-foreground">10K+</p>
              <p className="text-primary-foreground/60 text-sm">{t('authStores')}</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-primary-foreground">
                {regionInfo.currency === 'INR' ? '₹2Cr+' : regionInfo.currency === 'EUR' ? '€2M+' : '$2M+'}
              </p>
              <p className="text-primary-foreground/60 text-sm">{t('authProcessed')}</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-primary-foreground">99%</p>
              <p className="text-primary-foreground/60 text-sm">{t('authUptime')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
